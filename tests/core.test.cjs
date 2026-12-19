const assert=require('node:assert/strict');const C=require('../core.js');const seed=require('../sample-menu.json');
const now=(time)=>new Date(`2026-12-19T${time}:00+05:30`);
for(const [t,index,date] of [['00:00',0,'2026-12-19'],['07:30',0,'2026-12-19'],['09:30',0,'2026-12-19'],['09:44',0,'2026-12-19'],['09:45',1,'2026-12-19'],['14:44',1,'2026-12-19'],['14:45',2,'2026-12-19'],['21:44',2,'2026-12-19'],['21:45',0,'2026-12-20'],['23:59',0,'2026-12-20']])assert.deepEqual(C.featured(now(t)),{index,date},t);
for(const [t,k] of [['07:29','upcoming'],['07:30','serving'],['08:59','serving'],['09:00','limited'],['09:29','limited'],['09:30','ended']])assert.equal(C.status('2026-12-19',0,now(t)).kind,k,t);
assert.equal(C.clock(new Date('2026-12-19T18:30:00Z')).date,'2026-12-20');assert.equal(C.addDays('2026-12-31',1),'2027-01-01');assert.equal(C.weekday('2026-12-19'),'sat');assert.equal(C.weekday('2026-12-26'),'sat');assert.equal(C.validate(seed).errors.length,0);assert.ok(C.validate({...seed,effectiveDate:'2026-02-30'}).errors.length);assert.ok(C.validate({...seed,days:{}}).errors.length);assert.ok(C.validate({...seed,days:{...seed.days,sat:{...seed.days.sat,lunch:['x','X']}}}).errors.length);assert.equal(C.menuFor([seed,{...seed,effectiveDate:'2027-01-01',title:'New'}],'2026-12-31').title,seed.title);assert.equal(C.menuFor([seed,{...seed,effectiveDate:'2027-01-01',title:'New'}],'2027-01-01').title,'New');assert.equal(C.httpsUrl('javascript:alert(1)'),'');assert.equal(C.httpsUrl('https://forms.gle/example'),'https://forms.gle/example');console.log('PASS: IST switching, availability boundaries, calendar rollover, recurrence, scheduled menus, validation and URL checks.');
for(const [i,start,end] of [[0,'07:30','09:30'],[1,'12:30','14:30'],[2,'19:30','21:30']]){
 const m=C.MEALS[i];assert.equal(C.time(m.start),C.time(Number(start.slice(0,2))*60+Number(start.slice(3))));
 assert.equal(C.status('2026-12-19',i,now(start)).kind,'serving');assert.equal(C.status('2026-12-19',i,now(end)).kind,'ended');
 const before=new Date(now(end).getTime()-30*60000);assert.equal(C.status('2026-12-19',i,before).kind,'limited');
}
assert.equal(C.menuFor([], '2026-12-19'),null);
assert.equal(C.menuFor([{...seed,effectiveDate:'2027-01-01'}], '2026-12-19'),null);
assert.equal(C.addDays('2028-02-28',1),'2028-02-29');
assert.equal(C.validDate('2026-02-29'),false);
assert.equal(C.httpsUrl('https://user:pass@example.com'),'');
assert.equal(C.validate({...seed,title:'  '}).errors.length>0,true);
assert.equal(C.validate({...seed,days:{...seed.days,sat:{...seed.days.sat,breakfast:[]}}}).errors.length>0,true);
console.log('PASS: all meal boundaries, empty/future schedules, leap dates, malformed data and unsafe URL checks.');
// The converter controls semantic priority; validation must preserve that order.
const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');
const root=path.join(__dirname,'..');const browser={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,'seed.js'),'utf8'),browser);
assert.equal(JSON.stringify(browser.window.SRM_SEED),JSON.stringify(seed),'Offline seed and downloadable example must match');
const validated=C.validate(seed).value;
for(const day of C.DAYS)for(const {key} of C.MEALS)assert.deepEqual(validated.days[day][key],seed.days[day][key],`${day} ${key}: preserve supplied order`);
assert.deepEqual(seed.days.thu.dinner,['Palak Paneer','Chicken Bhuna Masala (H5)','Chana Masoor Dal','Roti','Ghee Rice','Rasgulla','Pickle','Salad']);
assert.deepEqual(seed.days.wed.dinner,['Dal Malka','Chicken Biryani (H5)','Roti','Fried Rice','Tomato Soup & Croutons','Moong Halwa','Pickle','Salad']);
assert.deepEqual(seed.days.sat.lunch,['Dahi Papdi Chaat','Honey Chilli Potato','Rajma','Roti','Rice','Green Chutney','Tamarind Chutney','Pickle','Salad']);
for(const day of C.DAYS){const dinner=seed.days[day].dinner;assert.match(dinner[1],/\(H5\)$/);assert.ok(dinner.indexOf('Roti')<dinner.findIndex(x=>/Rice$/.test(x)));}
console.log('PASS: example priority, H5 positioning, dal-only vegetarian main, and offline seed parity.');
