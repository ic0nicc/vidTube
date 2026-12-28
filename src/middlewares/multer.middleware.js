import multer from "multer";

const storage=multer.diskStorage({
  destination:function(req,file,cb){ // a function is created as sometimes the destination is decided at runtime...
    cb(null,"./public/temp")
  },
  filename:function(req,file,cb){
    cb(null,file.originalname)
  }
})

export const upload=multer({
  storage:storage
})