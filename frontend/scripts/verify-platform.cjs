const outputDir = process.env.VERIFY_OUTPUT || 'verification';
const {chromium,expect}=require('@playwright/test');
const fs=require('node:fs');
process.chdir(require('node:path').join(__dirname,'..'));
const baseURL=process.env.VERIFY_URL || 'http://localhost:3000';
const id=n=>String(n).padStart(24,'0');
function fixtures(){return {
 customers:[{_id:id(1),name:'Alex Morgan',email:'alex@example.test',phone:'555 0101',age:28,gender:'Other',subscription:'Monthly',startDate:'2026-10-01',endDate:'2026-11-01',goal:'Maintenance',height:175,weight:70,emergencyContact:{name:'Jordan',phone:'555 0102'},medicalConditions:'None',dietPreference:'Veg'}],
 nutrition:[{_id:id(2),foodItem:'Rolled oats',servingSize:'100 g',protein:13,carbs:68,fats:7,calories:379,fiber:10,sugar:1,foodType:'Veg',category:'Grains',dietaryRestrictions:['Vegetarian'],micronutrients:{calcium:52,iron:4.3}}],
 dietcategory:[{_id:id(3),name:'Maintenance',description:'Balanced everyday meals.'},{_id:id(4),name:'Weight Gain',description:'Meals for a considered gain plan.'},{_id:id(5),name:'Weight Loss',description:'Meals for a considered loss plan.'}],
 diets:[{_id:id(6),foodItem:'Morning oats',mealType:'Breakfast',servingSize:'1 bowl',protein:24,carbs:50,fats:8,calories:370,fiber:7,notes:'With yogurt and berries.',category:id(3)},{_id:id(7),foodItem:'Lentil bowl',mealType:'Lunch',servingSize:'1 bowl',protein:28,carbs:60,fats:10,calories:440,fiber:9,category:id(4)}]
};}
(async()=>{
 fs.mkdirSync(outputDir,{recursive:true});
 const browser=await chromium.launch({channel:'chrome',headless:true});
 const report={baseURL,api:'Mocked fixtures; no database writes',viewports:{},checks:[],errors:[],warnings:[]};
 try {
 for(const [name,viewport] of Object.entries({desktop:{width:1440,height:900},mobile:{width:390,height:844}})){
  const context=await browser.newContext({viewport,isMobile:name==='mobile',hasTouch:name==='mobile',deviceScaleFactor:1});
  const page=await context.newPage();const data=fixtures();let failSave=false;let next=20;let expired=false;
  page.on('pageerror',error=>report.errors.push(error.message));page.on('console',msg=>{if(msg.type()==='error'&&!/Failed to load resource:.*(500|401|409)/.test(msg.text()))report.errors.push(msg.text());if(msg.type()==='warning')report.warnings.push(msg.text());});
  await page.route('**/api/**',async route=>{
   const req=route.request(),url=new URL(req.url()),parts=url.pathname.split('/').filter(Boolean),entity=parts[1],recordId=parts[2];
   const body=req.postDataJSON();const send=(json,status=200)=>route.fulfill({status,json});
   if(entity==='auth'){if(recordId==='login')return send({token:'fixture-token',user:{id:id(9),username:'Jamie Coach',email:'coach@example.test'}});return send({message:'Registered'},201);}
   if(req.headers().authorization!=='Bearer fixture-token')return send({message:'Sign in required'},401);
   if(expired)return send({message:'Session expired'},401);
   if(failSave && req.method()!=='GET')return send({message:'Test save failure. Please retry.'},500);
   if(req.method()==='GET')return send(data[entity] || []);
   if(req.method()==='POST'){const record={...body,_id:id(next++)};data[entity].push(record);return send(entity==='diets'?{dietPlan:record}:entity==='dietcategory'?{newCategory:record}:record,201);}
   if(req.method()==='PUT'){const record={...body,_id:recordId};data[entity]=data[entity].map(item=>item._id===recordId?record:item);return send(entity==='diets'?{dietPlan:record}:entity==='dietcategory'?{updatedCategory:record}:record);}
   if(req.method()==='DELETE' && entity==='dietcategory' && data.diets.some(meal=>meal.category===recordId))return send({message:'Move or delete the meals in this category before deleting it.'},409);
   if(req.method()==='DELETE'){data[entity]=data[entity].filter(item=>item._id!==recordId);return send({message:'Deleted'});}
   return send({message:'Unknown'},404);
  });
  await page.goto(baseURL);await page.getByLabel('Email address').fill('coach@example.test');await page.getByLabel('Password',{exact:true}).fill('test-password');await page.getByRole('button',{name:'Sign in',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Welcome back, Jamie.'})).toBeVisible();
  await page.locator('#dashboard-customer').selectOption(id(1));await page.locator('#dashboard-weight').selectOption('2');await page.locator('#dashboard-goal').selectOption('Weight Gain');
  await expect(page.getByText('Morning oats',{exact:true})).toBeVisible();await expect(page.getByText('Lentil bowl',{exact:true})).toBeVisible();
  await page.screenshot({ animations: 'disabled',path:`${outputDir}/platform-${name}-dashboard.png`,fullPage:true});
  const routes=['customers','nutrition','dietcategory','diet','profile'];report.viewports[name]={};
  for(const route of routes){await page.goto(`${baseURL}/${route}`);await expect(page.locator('.page-heading h1')).toBeVisible();await page.waitForTimeout(150);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({ animations: 'disabled',path:`${outputDir}/platform-${name}-${route}.png`,fullPage:true});report.viewports[name][route]='rendered without horizontal page overflow';}
  if(name==='mobile'){await page.getByRole('button',{name:'Open navigation'}).click();await expect(page.getByRole('navigation',{name:'Main navigation'})).toBeVisible();await page.keyboard.press('Escape');await expect(page.getByRole('button',{name:'Open navigation'})).toBeFocused();report.checks.push('Mobile menu: focus restored after Escape');}
  await page.goto(`${baseURL}/nutrition`);await page.getByRole('button',{name:'Add nutrition item'}).click();const dialog=page.getByRole('dialog');
  await dialog.getByLabel('Food name').fill('Zero carb food');await dialog.getByLabel('Serving size').fill('100 g');await dialog.getByLabel('Food category').selectOption('Other');await dialog.getByLabel('Food type').selectOption('Veg');
  for(const label of ['Calories (kcal)','Protein (g)','Carbohydrates (g)','Fat (g)'])await dialog.getByLabel(label,{exact:false}).fill('0');
  await page.waitForTimeout(250);await expect(dialog.getByRole('button',{name:'Save changes'})).toBeInViewport();await page.screenshot({ animations: 'disabled',path:`${outputDir}/platform-${name}-dialog.png`,fullPage:true});
  await dialog.getByLabel('Calcium (mg)').fill('0');await dialog.getByLabel('Iron (mg)').fill('0');await dialog.getByLabel('Vegan',{exact:true}).check();
  if(name==='desktop'){failSave=true;await dialog.getByRole('button',{name:'Save changes'}).click();await expect(dialog.getByRole('alert')).toBeVisible();await expect(dialog.getByLabel('Food name')).toHaveValue('Zero carb food');failSave=false;report.checks.push('Failed save keeps dialog and entered values');}
  await dialog.getByRole('button',{name:'Save changes'}).click();await expect(page.getByRole('heading',{name:'Zero carb food'})).toBeVisible();
  await page.getByRole('button',{name:'Edit Zero carb food'}).click();await dialog.getByLabel('Food name').fill('Updated zero food');await dialog.getByLabel('Iron (mg)').fill('2');await dialog.getByRole('button',{name:'Save changes'}).click();await expect(page.getByRole('heading',{name:'Updated zero food'})).toBeVisible();
  await page.getByRole('button',{name:'Delete Updated zero food'}).click();await dialog.getByRole('button',{name:'Cancel'}).click();await expect(page.getByRole('heading',{name:'Updated zero food'})).toBeVisible();await page.getByRole('button',{name:'Delete Updated zero food'}).click();await dialog.getByRole('button',{name:'Delete record'}).click();await expect(page.getByRole('heading',{name:'Updated zero food'})).toHaveCount(0);
  report.checks.push(`${name}: nutrition create/edit/delete/cancel, zero values, nested micronutrients`);
  await page.goto(`${baseURL}/dietcategory`);await page.getByRole('button',{name:'Add category'}).click();await dialog.getByLabel('Category name').fill('Recovery');await dialog.getByLabel('Description').fill('Simple recovery meals');await dialog.getByRole('button',{name:'Save changes'}).click();await expect(page.getByRole('heading',{name:'Recovery',exact:true})).toBeVisible();
  await page.goto(`${baseURL}/diet`);await page.getByRole('button',{name:'Add meal'}).click();await dialog.getByLabel('Food name').fill('Recovery meal');await dialog.getByLabel('Meal type').selectOption('Dinner');await dialog.getByLabel('Diet category').selectOption({label:'Recovery'});await dialog.getByLabel('Serving size').fill('1 bowl');for(const label of ['Calories','Protein','Carbs','Fats','Fiber'])await dialog.getByLabel(label,{exact:false}).fill('0');await dialog.getByRole('button',{name:'Save changes'}).click();await expect(page.getByRole('heading',{name:'Recovery meal'})).toBeVisible();await page.getByRole('button',{name:'Recovery',exact:true}).click();await expect(page.getByRole('heading',{name:'Morning oats'})).toHaveCount(0);

  await page.getByRole('button',{name:'Edit Recovery meal'}).click();await dialog.getByLabel('Notes').fill('Updated meal note');await dialog.getByRole('button',{name:'Save changes'}).click();await expect(dialog).not.toBeVisible();await expect(page.locator('.resource-card').getByText('Updated meal note')).toBeVisible();
  await page.goto(baseURL+'/dietcategory');await page.getByRole('button',{name:'Delete Recovery',exact:true}).click();await dialog.getByRole('button',{name:'Delete record'}).click();await expect(dialog.getByRole('alert')).toContainText('Move or delete');await dialog.getByRole('button',{name:'Cancel'}).click();
  await page.goto(baseURL+'/diet');await page.getByRole('button',{name:'Delete Recovery meal',exact:true}).click();await dialog.getByRole('button',{name:'Delete record'}).click();await expect(page.getByRole('heading',{name:'Recovery meal'})).toHaveCount(0);
  await page.goto(baseURL+'/dietcategory');await page.getByRole('button',{name:'Edit Recovery',exact:true}).click();await dialog.getByLabel('Description').fill('Updated collection');await dialog.getByRole('button',{name:'Save changes'}).click();await expect(dialog).not.toBeVisible();await expect(page.locator('.resource-card').getByText('Updated collection')).toBeVisible();await page.getByRole('button',{name:'Delete Recovery',exact:true}).click();await dialog.getByRole('button',{name:'Delete record'}).click();await expect(page.getByRole('heading',{name:'Recovery',exact:true})).toHaveCount(0);
  report.checks.push(name+': categories and meals create/edit/delete, zero macros, category-in-use error');
  await page.goto(`${baseURL}/customers`);await page.getByRole('button',{name:'Edit Alex Morgan'}).click();await dialog.getByLabel('Emergency contact name').fill('Taylor');await dialog.getByRole('button',{name:'Save changes'}).click();await expect(page.getByRole('cell',{name:'Taylor 555 0102'})).toBeVisible();await page.getByRole('searchbox').fill('no-such-customer');await expect(page.getByRole('heading',{name:'No matching records'})).toBeVisible();
  await page.getByRole('button',{name:'Clear search'}).click();await page.getByRole('button',{name:'Add customer',exact:false}).click();
  for(const [label,value] of Object.entries({'Full name':'New Customer','Email address':'new@example.test','Phone number':'555 0201','Age (years)':'30','Subscription':'Annual','Start date':'2026-10-01','End date':'2027-10-01','Height (cm)':'170','Weight (kg)':'65','Emergency contact name':'Sam','Emergency contact phone':'555 0202'}))await dialog.getByLabel(label).fill(value);
  await dialog.getByLabel('Gender').selectOption('Other');await dialog.getByLabel('Goal',{exact:false}).selectOption('Maintenance');await dialog.getByLabel('Diet preference').selectOption('Veg');await dialog.getByRole('button',{name:'Save changes'}).click();await expect(page.getByRole('cell',{name:'New Customer new@example.test',exact:true})).toBeVisible();await page.getByRole('button',{name:'Delete New Customer',exact:true}).click();await dialog.getByRole('button',{name:'Delete record'}).click();await expect(page.getByRole('cell',{name:'New Customer new@example.test',exact:true})).toHaveCount(0);
  await page.getByRole('button',{name:'Sign out',exact:true}).click();await expect(page.getByRole('heading',{name:'Welcome back.'})).toBeVisible();expect(await page.evaluate(()=>localStorage.getItem('token'))).toBeNull();await page.goto(`${baseURL}/dashboard`);await expect(page.getByRole('heading',{name:'Welcome back.'})).toBeVisible();
  report.checks.push(`${name}: customer nested update, search, logout and protected-route reload`);
  await page.goto(baseURL+'/signup');await page.getByLabel('Your name').fill('New Coach');await page.getByLabel('Email address').fill('newcoach@example.test');await page.getByLabel('Password',{exact:true}).fill('test-password');await page.screenshot({ animations: 'disabled',path:`${outputDir}/platform-`+name+'-signup.png',fullPage:true});await page.getByRole('button',{name:'Create account',exact:true}).click();await expect(page.getByRole('status')).toContainText('Account created');
  await page.getByLabel('Email address').fill('coach@example.test');await page.getByLabel('Password',{exact:true}).fill('test-password');await page.getByRole('button',{name:'Sign in',exact:true}).click();await expect(page.getByRole('heading',{name:'Welcome back, Jamie.'})).toBeVisible();expired=true;await page.goto(baseURL+'/customers');await expect(page.getByRole('heading',{name:'Welcome back.'})).toBeVisible();expect(await page.evaluate(()=>localStorage.getItem('token'))).toBeNull();report.checks.push(name+': signup success and expired-session redirect');
  await context.close();
 }
 }finally{await browser.close();}
 fs.writeFileSync(`${outputDir}/platform-results.json`,JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));expect(report.errors).toEqual([]);
})().catch(error=>{console.error(error);process.exitCode=1;});
