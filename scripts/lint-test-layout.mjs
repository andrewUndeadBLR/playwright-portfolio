import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, sep } from 'node:path';
import ts from 'typescript';

const failures = [];

function inspect(filePath) {
  const path = filePath.split(sep).join('/');
  const source = ts.createSourceFile(path, readFileSync(filePath, 'utf8'), ts.ScriptTarget.Latest, true);
  const inSteps = path.includes('/src/steps/');
  const inPages = path.includes('/src/pages/');
  const isSpec = path.endsWith('.spec.ts');

  function fail(node, reason) {
    const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
    failures.push(`${path}:${line + 1}: ${reason}`);
  }

  if (isSpec && !/^(api|ui)\/tests\//.test(path)) {
    fail(source, 'Specs belong under api/tests or ui/tests.');
  }

  function visit(node) {
    if (ts.isImportSpecifier(node) && !inSteps && (node.propertyName ?? node.name).text === 'expect') {
      fail(node, 'Import Playwright expect only in step modules.');
    }
    if (ts.isCallExpression(node)) {
      const callee = node.expression;
      if (!inSteps && ((ts.isIdentifier(callee) && callee.text === 'expect')
        || (ts.isPropertyAccessExpression(callee) && callee.name.text === 'expect'))) {
        fail(node, 'Keep assertions in step modules.');
      }
      if (ts.isPropertyAccessExpression(callee) && callee.name.text === 'waitForTimeout') {
        fail(node, 'Wait for observable state instead of fixed sleeps.');
      }
    }
    if ((inSteps || inPages) && ts.isMethodDeclaration(node)
      && node.modifiers?.some(modifier => modifier.kind === ts.SyntaxKind.AsyncKeyword)) {
      const decorated = ts.getDecorators(node)?.some(({ expression }) => ts.isCallExpression(expression)
        && ts.isIdentifier(expression.expression) && expression.expression.text === 'step'
        && expression.arguments.length === 0);
      if (!decorated) fail(node, 'Async Page Object and Steps methods need @step() with no arguments.');
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}

function walk(directory) {
  if (!existsSync(directory)) return;
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) walk(path);
    else if (entry.name.endsWith('.ts')) inspect(path);
  }
}

for (const directory of ['api', 'ui']) walk(directory);
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else {
  console.log('Test layout checks passed.');
}
