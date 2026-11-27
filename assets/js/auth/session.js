const KEY="iot_vehicle_session";
export function getSession(){try{return JSON.parse(sessionStorage.getItem(KEY)||"null")}catch{return null}}
export function saveSession(data){sessionStorage.setItem(KEY,JSON.stringify(data))}
export function clearSession(){sessionStorage.removeItem(KEY)}
export function startGuestSession(){saveSession({guest:true,usuario:null,usu_id:null,nombre:"INVITADO",usu_rol:0,expiresAt:Date.now()+180000})}
export function guardPage(){const s=getSession();if(!s){location.replace("./login.html");return null}if(s.guest&&Date.now()>=s.expiresAt){clearSession();location.replace("./login.html");return null}if(s.guest){const remaining=Math.max(0,s.expiresAt-Date.now());setTimeout(()=>{const current=getSession();if(current?.guest&&Date.now()>=current.expiresAt){clearSession();location.replace("./login.html")}},remaining)}return s}
export function logout(){clearSession();location.replace("./login.html")}
