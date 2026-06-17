const asyncHandler=(requestHandler)=>{
    return (req,res ,next)=>{// its modern sentex agar smj nhi aaye to  gpt krke smj lena
        Promise.resolve(requestHandler(req,res,next)).
        catch((err)=>next(err))
    }
}

export {asyncHandler}


//cosnt asynchandler =()=>{}
//const asynchandler=(func)=>()=>{}
//const asynchandler=(func)=>async()=>{}

/*
const asyncHandler=(fn)=> async(req,res,next)
=>{
    try{
        await fn(req,res,next)
    }catch(error){
        res.status(err.code||500).json({
            sucess:false,
            message:err,message
        })
    }
}*/