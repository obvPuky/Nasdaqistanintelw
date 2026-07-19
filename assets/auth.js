/* ==========================================================================
   NasdaqistanIntel — client-side auth (DEMO ONLY)
   This is a static site with no backend. "Accounts" live entirely in this
   browser's localStorage. There is no password hashing worth the name and
   no server ever validates anything. Do not use a real password here, and
   do not use this as a template for anything that needs real security.
   ========================================================================== */

const NI_USERS_KEY = 'ni_users';
const NI_SESSION_KEY = 'ni_session';

function niGetUsers(){
  try{ return JSON.parse(localStorage.getItem(NI_USERS_KEY)) || []; }
  catch(e){ return []; }
}
function niSaveUsers(users){
  localStorage.setItem(NI_USERS_KEY, JSON.stringify(users));
}
// Not real security — just enough obfuscation that a codename isn't sitting
// in plaintext next to itself. See the disclosure above.
function niObscure(str){
  return btoa(unescape(encodeURIComponent(str))).split('').reverse().join('');
}
function niRegister(username, password){
  username = username.trim();
  if(!username || !password) return {ok:false, msg:'Codename and passphrase are both required.'};
  const users = niGetUsers();
  if(users.some(u=>u.username.toLowerCase()===username.toLowerCase())){
    return {ok:false, msg:'That codename is already on file.'};
  }
  users.push({username, pass:niObscure(password), created:new Date().toISOString()});
  niSaveUsers(users);
  niSetSession(username);
  return {ok:true};
}
function niLogin(username, password){
  const users = niGetUsers();
  const u = users.find(x=>x.username.toLowerCase()===username.trim().toLowerCase());
  if(!u || u.pass !== niObscure(password)){
    return {ok:false, msg:'Codename or passphrase not recognized.'};
  }
  niSetSession(u.username);
  return {ok:true};
}
function niSetSession(username){
  localStorage.setItem(NI_SESSION_KEY, username);
}
function niCurrentUser(){
  return localStorage.getItem(NI_SESSION_KEY);
}
function niLogout(){
  localStorage.removeItem(NI_SESSION_KEY);
}
