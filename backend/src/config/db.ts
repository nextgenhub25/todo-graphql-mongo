import mongoose from 'mongoose'

export const connectDB = async()=>{
    try {
        const con=await mongoose.connect(process.env.MONGO_URI as string  )
        console.log(`MongoDB connected : ${con.connection.host} ${con.connection.name} ${con.connection.port}`)
    } catch (error) {
        console.error('Error connecting to MongoDB:', error)
        process.exit(1) // Exit the process with failure
    }
}