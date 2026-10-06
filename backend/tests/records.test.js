import test from 'node:test';
import assert from 'node:assert/strict';
import DietPlan from '../models/dietModel.js';
import Nutrition from '../models/nutritionModel.js';
import { deleteDietCategory } from '../controllers/dietCategoryController.js';
import { updateDietPlan } from '../controllers/dietController.js';
const response = () => ({statusCode:200,status(value){this.statusCode=value;return this;},json(body){this.body=body;return this;}});
test('nutrition and meals accept zero values and reject negatives', () => {
 const nutrition=new Nutrition({foodItem:'Test',protein:0,carbs:0,fats:0,calories:0,servingSize:'100 g',category:'Other',foodType:'Veg'});
 assert.equal(nutrition.validateSync(),undefined);nutrition.protein=-1;assert.ok(nutrition.validateSync().errors.protein);
 const meal=new DietPlan({foodItem:'Test',mealType:'Lunch',servingSize:'100 g',calories:0,protein:0,carbs:0,fats:0,fiber:0,category:'000000000000000000000001'});
 assert.equal(meal.validateSync(),undefined);meal.fiber=-1;assert.ok(meal.validateSync().errors.fiber);
});
test('a category with meals cannot be deleted', async t => {
 t.mock.method(DietPlan,'exists',async()=>({_id:'existing'}));
 const res=response();await deleteDietCategory({params:{id:'category'}},res);assert.equal(res.statusCode,409);assert.match(res.body.message,/Move or delete/);
});
test('meal updates can clear notes and set nutrients to zero', async t => {
 const meal={mealType:'Lunch',foodItem:'Food',servingSize:'100 g',calories:200,protein:20,carbs:30,fats:4,fiber:2,notes:'Old note',async save(){return this;}};
 t.mock.method(DietPlan,'findById',async()=>meal);
 const res=response();await updateDietPlan({params:{id:'meal'},body:{notes:'',protein:0,fats:0}},res);
 assert.equal(res.statusCode,200);assert.equal(res.body.dietPlan.notes,'');assert.equal(res.body.dietPlan.protein,0);assert.equal(res.body.dietPlan.carbs,30);
});
