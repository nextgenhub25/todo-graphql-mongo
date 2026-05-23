import mongoose, {
    Document,
    Model,
    Schema,
    Types,
} from "mongoose";

export interface ITodos extends Document {
    title: string;
    category: Types.ObjectId;
    description: string;
    price: number;
    image: string;
    status: string;
    priority: string;
    userId:string;
    createdAt: Date;
    updatedAt: Date;
}

const TodosSchema = new Schema<ITodos>(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },

        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            required: true,
        },

        description: {
            type: String,
            required: true,
            trim: true,
        },

        price: {
            type: Number,
            required: true,
        },

        image: {
            type: String,
            required: true,
        },
        status: {
            type: String,
            enum: ["pending", "completed"],
            default: "pending",
        },

        priority: {
            type: String,
            enum: ["low", "medium", "high"],
            default: "medium",
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        }
    },
    {
        timestamps: true,
    }
);

const Todos: Model<ITodos> =
    mongoose.models.Todos ||
    mongoose.model<ITodos>("Todos", TodosSchema);

export default Todos;