import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { requireAuth } from '../middleware/requireAuth.js';
import { registerUser, loginUser } from '../controllers/authController.js';

process.env.JWT_SECRET = 'local-test-key-not-for-deployment';
function response() { return { statusCode: 200, status(value) { this.statusCode=value; return this; }, json(value) { this.body=value; return this; } }; }
test('data guard rejects absent and forged credentials', () => {
  for (const header of ['', 'Bearer invalid', 'Bearer ' + jwt.sign({id:'123'}, 'wrong-key')]) {
    const res=response(); let reached=false;
    requireAuth({get:()=>header}, res, ()=>{reached=true;});
    assert.equal(res.statusCode,401); assert.equal(reached,false);
  }
});
test('data guard accepts a valid token and rejects expired tokens', () => {
  for (const expired of [false,true]) {
    const token=jwt.sign({id:'user-1'},process.env.JWT_SECRET,{expiresIn:expired?-1:60});
    const req={get:()=>`Bearer ${token}`},res=response();let reached=false;
    requireAuth(req,res,()=>{reached=true;});
    assert.equal(reached,!expired); if(!expired)assert.equal(req.user.id,'user-1');
  }
});
test('authentication validates inputs before database access', async () => {
  const register=response(); await registerUser({body:{username:'',email:'bad',password:'x'}},register); assert.equal(register.statusCode,400);
  const login=response(); await loginUser({body:{email:{$ne:null},password:'test'}},login); assert.equal(login.statusCode,400);
});
