import mongoose, { Schema } from "mongoose";
import { Model } from "mongoose";

export interface ICategory extends Document{
    name:string;
    slug:string;
}

const CategorySchema=new Schema<ICategory>({
    name:{type:String, required:true},
    slug:{type:String,required:true},
},{timestamps:true});

const Category:Model<ICategory>=mongoose.models.Category || mongoose.model<ICategory>("Category",CategorySchema)

export default Category;