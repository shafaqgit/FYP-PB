const User = require('../../models/user');
const jwt = require('jsonwebtoken');
exports.signup=(req, res ) =>
{
    User.findOne({ email: req.body.email})
    .exec((error,user) => {
        if(user) return res.status(400).json({
        message: 'Admin already registered'
     });

     const {
        firstName,
        lastName,
        email,
        password

     } = req.body;

     const _user = new User({
        firstName ,
        lastName , 
        email, 
        password,
        username: Math.random().toString(),
        role:'admin'
    });
    _user.save((error , data)=>{
        if(error){
            return res.status(400).json({
                message: 'User could not be registered...Something went wrong'
            });
        }
        if(data)
        {
            return res.status(200).json({
                message:'Admin created Successfully'
            })
        }
      });
    });
}
exports.signin = (req , res ) => {
    // Check if MongoDB is connected
    const mongoose = require('mongoose');
    const isDbConnected = mongoose.connection.readyState === 1;
    
    // Mock login for testing when database is not connected
    if (!isDbConnected) {
        console.log('⚠️  Database not connected - using mock login');
        // Mock credentials for testing
        if (req.body.email === 'admin@test.com' && req.body.password === 'admin123') {
            const token = jwt.sign(
                {id: 'mock-admin-id'}, 
                process.env.JWT_SECRET || 'mock-secret-key', 
                {expiresIn:'1h'}
            ); 
            return res.status(200).json({
                token,
                user: {
                    _id: 'mock-admin-id',
                    firstName: 'Admin',
                    lastName: 'User',
                    email: 'admin@test.com',
                    role: 'admin',
                    fullName: 'AdminUser'
                }
            });
        } else {
            return res.status(400).json({
                message: 'Invalid credentials. Use: admin@test.com / admin123'
            });
        }
    }
    
    // Original database login
    User.findOne({email: req.body.email})
    .exec((error, user) => {
        if (error) return res.status(400).json({error});
        if(user){
           if(user.authenticate(req.body.password) && user.role === 'admin'){
             const token = jwt.sign({id:user._id}, process.env.JWT_SECRET,{expiresIn:'1h'}); 
             const {_id ,firstName,lastName,email,role,fullName} = user;
             res.status(200).json({
                token,
                user: {
                   _id, firstName,lastName,email,role,fullName
                }
             });
           }else{
            return res.status(400).json({
               message: 'Invalid Password'
            })
           }
        }else{
            return res.status(400).json({message:'Something went wrong'})
        }
     });
}
exports.requireSignin = (req , res , next) =>
{
    const token = req.headers.authorization.split("")[1];

   // console.log(token);
    // const  jwt.decode(token,process.JWT_SECRET);
    const user = jwt.verify(token, process.JWT_SECRET);
    req.user= user;
    next();
    //jwt.decode()
}