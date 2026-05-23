import fs from "fs"
import path from "path"

export const storeUpload = async (file: any) => {
  const { createReadStream, filename } =
    await file

  const uploadDir = path.join(
    process.cwd(),
    "uploads"
  )

  // ✅ create folder if missing
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, {
      recursive: true,
    })
  }

  const uniqueName =
    Date.now() + "-" + filename

  const filePath = path.join(
    uploadDir,
    uniqueName
  )

  await new Promise((resolve, reject) => {
    createReadStream()
      .pipe(fs.createWriteStream(filePath))
      .on("finish", resolve)
      .on("error", reject)
  })

  return `uploads/${uniqueName}`
}