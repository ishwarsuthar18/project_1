class Apierror extends Error {
    constructor(
        statuscode,
        message="something went wrong",
        errors=[],
        statck="",
    ){
        super(message)
        this.statuscode=statuscode,
      //  this.data=data,
        this.message=message,
        this.success=false,
        this.errors=errors

        if(statck){
            this.statck=statck
        }else{Error.captureStackTrace(this,this.constructor)

        }
        
    }
     
}
// ab export kr dete hai 
export {Apierror}