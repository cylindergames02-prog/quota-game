/* What there is to achieve, and what the company pays for it. Only data, so that tools/balance.mjs can play with it too.
   key: [title, what for (the number stands for #), the steps, the money for every step].
   A piece of junk is worth the same on the first day and on the last; the money from here is a tip on top of the wages, never a way round the work:
   nothing here may pay more for a minute than honest work does at that time (node tools/balance.mjs farm). What is only fun pays pocket money. */
export const GOALS={
 first:['FIRST DAY','Get # item through the sluice',[1],[10]],
 hundred:['PAID BY THE PIECE','Deliver # items',[100,250,500],[20,30,60]],
 thousand:['CAREER PATH','Deliver # items',[1e3,2500,5e3],[100,200,400]],
 tenk:['NO WEEKENDS','Deliver # items',[1e4,25e3,5e4],[1000,3000,6000]],
 hundredk:['LIFER','Deliver # items',[1e5,25e4,5e5],[2e4,4e4,7e4]],
 million:['THE QUOTA','Deliver # items',[1e6],[1]],
 find1:['THIS IS NOT JUNK','Special things found: #',[1,3,6],[10,20,40]],
 find10:['FAN','Special things found: #',[10,20,35],[80,200,500]],
 find50:['COLLECTOR','Special things found: #',[50,75,100],[1000,3500,8000]],
 find100:['MUSEUM DIRECTOR','Find all # special things',[183],[6e4]],
 legend:['IT BELONGS IN A MUSEUM','Legendary things found: #',[1,5,15],[50,500,1e4]],
 sunk:['NOBODY SAW THAT','Legendary things flushed: #',[1,5,15],[50,400,8000]],
 open25:['CROWBAR DIPLOMA','Open # crates',[10,25,60],[15,30,70]],
 open250:['UNBOXING CHANNEL','Open # crates',[120,250,500],[150,350,800]],
 colossal:['THINK BIGGER','Colossal crates emptied: #',[1,5,20],[300,1500,6000]],
 container:['SPECIAL DELIVERY','Containers emptied: #',[1,4,10],[1000,6000,25e3]],
 pour:['NOT MY MESS','Pour # crates empty',[5,20,60],[15,60,200]],
 sweep:['EMPLOYEE OF THE BROOM','Sweep junk for # minutes',[2,10,30],[15,80,800]],
 flushed:['HUMAN WASTE','Times you got flushed: #',[1,5,20],[5,15,50]],
 full:['PLEASE DO NOT OVERFILL','Release # full sluices',[3,15,60],[20,100,800]],
 gate:['YOU KNOW WHY','Take a crate to the gate # times',[5],[5]],
 run:['CARDIO','Kilometres you ran: #',[1,5,20],[10,60,1000]],
 long:['NATURAL TALENT','Throws landed from 7 metres: #',[1,10,50],[5,15,50]],
 jobs:['YES, OFFICE','Calls from the office answered: #',[1,5,12],[10,50,500]],
 plumber:['PLUMBER\'S MATE','Times you jumped in to unclog it: #',[1,4,12],[15,60,500]],
 spring:['BOING','Crates opened that were packed wrong: #',[1,5,15],[10,30,100]],
 slid:['PLAYGROUND','Rides down the slide: #',[1,8,25],[5,20,60]],
 cart:['OWN VEHICLE','Crate cart at level #',[1,3,6],[50,1000,15e3]],
 press:['FEEDING TIME','Put # crates into the press',[10,100,600],[100,2000,2e4]],
 cubes:['GEOMETRY','Cubes pressed: #',[5,100,1000],[50,1000,12e3]],
 maxed:['NOTHING LEFT TO BUY','Upgrades finished: #',[1,8,25],[500,2e4,6e4]],
 props:['INTERIOR DESIGNER','Different furniture down the sluice: #',[1,5,15],[5,10,40]],
 // these take two
 catch:['SAFE HANDS','Throw # things into a colleague\'s basket',[10,50,250],[10,30,100]],
 bonk:['WORKPLACE ACCIDENT','Colleagues hit with junk: #',[1,10,50],[5,15,50]],
 shove:['TEAM BUILDING','Shove a colleague # times',[10,50],[5,20]],
 boost:['HUMAN LADDER','Legs up given to a colleague: #',[1,10],[5,25]]};
/** how fast somebody can do each of them who does nothing else: seconds for one, and how many things have been delivered before it is possible at all.
    Only for tools/balance.mjs, which shows whether one of them is a way round the work */
export const FARM={open25:[4,0],open250:[4,0],pour:[14,100],sweep:[60,0],flushed:[14,0],full:[45,0],gate:[8,0],run:[190,0],long:[3,0],jobs:[90,0],plumber:[60,0],spring:[60,0],slid:[9,0],props:[15,0],colossal:[240,1400],container:[1500,5000],press:[12,5000],cubes:[4,5000],catch:[1.6,0],bonk:[1.6,0],shove:[.9,0],boost:[6,0]};
