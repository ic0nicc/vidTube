import {asyncHandler} from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import {User} from "../models/user.model.js";
import {uploadOnCloudinary} from "../utils/cloudinary.js"
import {ApiResponse} from "../utils/apiResponse.js"

const registerUser=asyncHandler(async(req,res)=>{

  //destructuring the fields...
  const {fullName,email,userName,password}=req.body;

  //validating nonEmpty...
  if(fullName===""){
    throw new ApiError(400,"fullname is required")
  }
  else if(email===""){
    throw new ApiError(400,"email is required");
  }
  else if(userName===""){
    throw new ApiError(400,"userName is required");
  }
  else if(password===""){
    throw new ApiError(400,"password is required")
  }

  //now i will check if the user already exists or not...
  const existedUser=User.findOne({
    $or:[{
      userName:userName,
      email:email
    }]    
  })
  if(existedUser){
    throw new ApiError(409,"User with username or email already exists");
  }

  //extracting the local paths of avatar and coverImage.
  //the middleware already gets executed before this controller function
  const avatarLocalPath=req.files?.avatar[0]?.path;
  const coverImageLocalPath=req.files?.coverImage[0]?.path;

  //now checking if avatar is present or not...
  if(!avatarLocalPath){
    throw new ApiError(400,"Avatar is required.");
  }

  //uploading the avatar and coverImage to cloudinary. returns a response
  const avatar=await uploadOnCloudinary(avatarLocalPath);
  const coverImage=await uploadOnCloudinary(coverImageLocalPath);

  //now i will save the user to the database...
  if(!avatar){
    return new ApiError(400,"avatar not present.");
  }
  const user=await User.create({
    fullName:fullName,
    avatar:avatar.url,
    coverImage:coverImage?.url || "",
    email:email,
    password:password,
    userName:userName.toLowerCase()
  })

  //checking whether the user is succesfully created and then dropiing the password and refreshToken...
  const createdUser= await User.findById(user._id).select(
    "-password -refreshToken"
  );
  if(!createdUser){
    return new ApiError(500,"Something went wrong while registering the user");
  }

  //returning the response
  return res.status(201).json(
    new ApiResponse(200,"User registered successfully")
  )
})
export {registerUser}