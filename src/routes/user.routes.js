import {Router} from 'express';
import { loginuser,
    logoutuser,
    registeruser,
    refreshAccessToken,
    changecurrentpassword,
    getCurrentuser,
    updateAccountdetails,
    updateuseravatar,
    updateusercoverimage,
    getUserchannelprofile,
    getwatchhistory,} from '../controllers/user.controller.js';
import {upload} from '../middlewares/multer.middleware.js';
import { verifyJWT } from '../middlewares/auth.middleware.js';
import { verify } from 'jsonwebtoken';

const router =Router()
router.route("/register").post(upload.fields([{
    name:"avatar",
    maxcount:1,
},{
    name:"coverimage",
    maxcount:1,
}]),registeruser)

router.route("/login").post(loginuser)


//secured routes
router.route("/logout").post(verifyJWT,logoutuser)
router.route("/refresh-token").post(refreshAccessToken)
router.route("/change-password").post(verifyJWT,
    changecurrentpassword
)
router.route("/current-user").get(verifyJWT,
    getCurrentuser
)
router.route("/update-account").patch(verifyJWT,
    updateAccountdetails
)
router.route("/avatar").patch(verifyJWT,upload.single
    ("avatar"),updateuseravatar
)
router.route("/cover-image").patch(verifyJWT,
    upload.single("cover-image"),updateusercoverimage
)

//isko params me se le rhe hai to 
router.route("/c/:username").get(verifyJWT,
    getUserchannelprofile
)
router.route("/history").get(verifyJWT,
    getwatchhistory)

export default router