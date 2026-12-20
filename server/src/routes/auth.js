const router=require('express').Router(); const asyncHandler=require('../utils/asyncHandler'); const c=require('../controllers/auth'); const {authenticate}=require('../middleware/auth');
router.post('/register',asyncHandler(c.register)); router.post('/login',asyncHandler(c.login)); router.get('/me',authenticate,asyncHandler(c.me)); module.exports=router;
