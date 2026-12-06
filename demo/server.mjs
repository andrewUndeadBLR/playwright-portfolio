import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';

const shipments = new Map();
const nextStatus = { BOOKED: 'PICKED_UP', PICKED_UP: 'DELIVERED', DELIVERED: null };

function json(res, code, body) {
  res.writeHead(code, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

async function parseBody(req) {
  try {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return null;
  }
}

createServer(async (req, res) => {
  const path = new URL(req.url ?? '/', 'http://localhost').pathname;
  const method = req.method;
  try {
    if (path === '/health' && method === 'GET') return json(res, 200, { status: 'ok' });
    if (path === '/' && method === 'GET') {
      const html = await readFile(new URL('./index.html', import.meta.url));
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      return res.end(html);
    }
    if (path === '/api/shipments' && method === 'POST') {
      const body = await parseBody(req);
      const pickup = typeof body?.pickup === 'string' ? body.pickup.trim() : '';
      const delivery = typeof body?.delivery === 'string' ? body.delivery.trim() : '';
      if (!pickup || !delivery) return json(res, 400, { error: 'Pickup and delivery are required.' });
      const shipment = { id: randomUUID(), pickup, delivery, status: 'BOOKED' };
      shipments.set(shipment.id, shipment);
      return json(res, 201, shipment);
    }
    const route = /^\/api\/shipments\/([^/]+)(\/status)?$/.exec(path);
    if (route && ((method === 'GET' && !route[2]) || (method === 'PATCH' && route[2]))) {
      const shipment = shipments.get(route[1]);
      if (!shipment) return json(res, 404, { error: 'Shipment not found.' });
      if (method === 'GET') return json(res, 200, shipment);
      const status = (await parseBody(req))?.status;
      if (typeof status !== 'string' || !Object.hasOwn(nextStatus, status)) {
        return json(res, 400, { error: 'Unknown shipment status.' });
      }
      if (nextStatus[shipment.status] !== status) {
        return json(res, 409, { error: 'Invalid shipment status transition.' });
      }
      shipment.status = status;
      return json(res, 200, shipment);
    }
    return json(res, 404, { error: 'Not found.' });
  } catch (error) {
    if (error?.code === 'ENOENT') return json(res, 404, { error: 'Not found.' });
    console.error(error);
    return json(res, 500, { error: 'Unexpected demo service error.' });
  }
}).listen(Number(process.env.PORT ?? 4173), '127.0.0.1');
