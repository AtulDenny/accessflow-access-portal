const router=require('express').Router(); const asyncHandler=require('../utils/asyncHandler'); const {authenticate,authorize}=require('../middleware/auth'); const c=require('../controllers/audit');
router.get('/',authenticate,authorize('admin'),asyncHandler(c.list)); module.exports=router;
