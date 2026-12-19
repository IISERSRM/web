// Loaded only if the deployment has a Firebase project configured.
import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import {getAuth,GoogleAuthProvider,signInWithPopup,onAuthStateChanged,signOut} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import {getFirestore,collection,doc,onSnapshot,getDocs,query,orderBy,limit,runTransaction,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';
export function connect(config,handlers){
 const app=initializeApp(config),db=getFirestore(app),auth=getAuth(app),menus=collection(db,'menus'),settings=doc(db,'public','settings'),history=collection(db,'history');
 const offMenu=onSnapshot(menus,{includeMetadataChanges:true},s=>{if(!s.metadata.fromCache&&!s.metadata.hasPendingWrites)handlers.menus(s.docs.map(d=>({...d.data(),effectiveDate:d.id})));else if(s.metadata.fromCache)handlers.menuOffline();},e=>handlers.error(e,'menus'));
 const offSettings=onSnapshot(settings,{includeMetadataChanges:true},s=>{if(!s.metadata.fromCache&&!s.metadata.hasPendingWrites)handlers.settings(s.exists()?s.data():{});else if(s.metadata.fromCache)handlers.settingsOffline();},e=>handlers.error(e,'settings'));
 let generation=0,offAdmin=null;
 onAuthStateChanged(auth,async user=>{const n=++generation;offAdmin?.();offAdmin=null;if(!user){handlers.auth(null,false);return;}try{const token=await user.getIdTokenResult();const email=token.claims.email;if(n!==generation)return;if(!email||token.claims.email_verified!==true||token.signInProvider!=='google.com'){handlers.auth(user,false);return;}offAdmin=onSnapshot(doc(db,'admins',email),{includeMetadataChanges:true},s=>{if(n!==generation)return;if(!s.metadata.fromCache)handlers.auth(user,s.exists()&&s.data().enabled===true);},e=>{if(n===generation)handlers.auth(user,false,e);});}catch(e){if(n===generation)handlers.auth(user,false,e);}});
 return {login:()=>signInWithPopup(auth,new GoogleAuthProvider()),logout:()=>signOut(auth),
  async publish(menu){const ref=doc(menus,menu.effectiveDate),revision=doc(history);await runTransaction(db,async tx=>{const previous=await tx.get(ref);tx.set(ref,{...menu,updatedAt:serverTimestamp()});tx.set(revision,{action:'publish',menu,previous:previous.exists()?strip(previous.data()):null,actor:auth.currentUser.email,createdAt:serverTimestamp()});});},
  async cancel(date){const ref=doc(menus,date),revision=doc(history);await runTransaction(db,async tx=>{const previous=await tx.get(ref);if(!previous.exists())throw Error('Schedule no longer exists.');tx.delete(ref);tx.set(revision,{action:'cancel',menu:strip(previous.data()),previous:null,actor:auth.currentUser.email,createdAt:serverTimestamp()});});},
  async saveSettings(value){const revision=doc(history);await runTransaction(db,async tx=>{await tx.get(settings);tx.set(settings,{...value,updatedAt:serverTimestamp()});tx.set(revision,{action:'settings',menu:null,previous:null,actor:auth.currentUser.email,createdAt:serverTimestamp()});});},
  async history(){const s=await getDocs(query(history,orderBy('createdAt','desc'),limit(100)));return s.docs.map(d=>({id:d.id,...d.data()}));},disconnect(){offMenu();offSettings();offAdmin?.();}};
}
function strip(x){const {updatedAt,...rest}=x;return rest;}
