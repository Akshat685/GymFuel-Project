import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import jwt from 'jsonwebtoken';
import { once } from 'node:events';
import authRoutes from '../routes/authRoutes.js';
import customerRoutes from '../routes/customerRoutes.js';
import nutritionRoutes from '../routes/nutritionRoutes.js';
import dietRoutes from '../routes/dietRoutes.js';
import categoryRoutes from '../routes/dietCategoryRoutes.js';
import Customer from '../models/customerModel.js';

// Exercise real Express routers with model stubs, never a live database.
test('updated Express stack preserves authentication and API contracts', async t => {
  process.env.JWT_SECRET = 'http-regression-key-not-for-deployment';
  const fixture = { _id:'000000000000000000000001',name:'Fixture Customer' };
  t.mock.method(Customer,'find',async () => [fixture]);
  const app=express();app.locals.connectDB=async () => {};app.use(express.json());
  app.use('/api/auth',authRoutes);app.use('/api/customers',customerRoutes);
  app.use('/api/nutrition',nutritionRoutes);app.use('/api/diets',dietRoutes);app.use('/api/dietcategory',categoryRoutes);
  const server=app.listen(0,'127.0.0.1');await once(server,'listening');
  t.after(() => new Promise(resolve => { server.closeAllConnections();server.close(resolve); }));
  const base=`http://127.0.0.1:${server.address().port}`;
  for (const path of ['customers','nutrition','diets','dietcategory']) {
    const result=await fetch(`${base}/api/${path}`);assert.equal(result.status,401);await result.json();
  }
  const invalid=await fetch(`${base}/api/auth/register`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:'',email:'bad',password:'short'})});assert.equal(invalid.status,400);await invalid.json();
  const token=jwt.sign({id:'fixture-user'},process.env.JWT_SECRET,{algorithm:'HS256',expiresIn:60});
  const authorized=await fetch(`${base}/api/customers`,{headers:{Authorization:`Bearer ${token}`}});assert.equal(authorized.status,200);assert.deepEqual(await authorized.json(),[fixture]);
  const expired=jwt.sign({id:'fixture-user'},process.env.JWT_SECRET,{algorithm:'HS256',expiresIn:-1});
  const rejected=await fetch(`${base}/api/customers`,{headers:{Authorization:`Bearer ${expired}`}});assert.equal(rejected.status,401);await rejected.json();
});
