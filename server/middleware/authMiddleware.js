// // middleware/authMiddleware.js
// const jwt = require('jsonwebtoken');
// const User = require('../models/User');

// // Verify token middleware
// exports.verifyToken = async (req, res, next) => {
//   try {
//     const token = req.headers.authorization;
    
//     if (!token) {
//       return res.status(401).json({ error: "Access denied. No token provided." });
//     }
    
//     const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
//     req.user = decoded;
    
//     // Optionally fetch full user details
//     const user = await User.findById(decoded.id).select('-password');
//     if (!user) {
//       return res.status(401).json({ error: "User not found" });
//     }
    
//     req.userDetails = user;
//     next();
//   } catch (error) {
//     console.error("Auth error:", error);
//     return res.status(401).json({ error: "Invalid token." });
//   }
// };

// // Check role middleware
// exports.checkRole = (allowedRoles) => {
//   return (req, res, next) => {
//     try {
//       const userRole = req.user?.role || req.userDetails?.role;
      
//       if (!userRole) {
//         return res.status(403).json({ error: "Access denied. No role assigned." });
//       }
      
//       if (!allowedRoles.includes(userRole)) {
//         return res.status(403).json({ 
//           error: `Access denied. ${userRole} role not authorized. Required: ${allowedRoles.join(', ')}` 
//         });
//       }
      
//       next();
//     } catch (error) {
//       console.error("Role check error:", error);
//       return res.status(500).json({ error: "Error checking role permissions" });
//     }
//   };
// };

// // Optional: Check if user is admin
// exports.isAdmin = async (req, res, next) => {
//   try {
//     const user = await User.findById(req.user.id);
//     if (!user || user.role !== 'admin') {
//       return res.status(403).json({ error: "Admin access required" });
//     }
//     next();
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };

// // Optional: Check if user is staff or admin
// exports.isStaffOrAdmin = async (req, res, next) => {
//   try {
//     const user = await User.findById(req.user.id);
//     if (!user || (user.role !== 'staff' && user.role !== 'admin' && user.role !== 'faculty')) {
//       return res.status(403).json({ error: "Staff or Admin access required" });
//     }
//     next();
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verify token middleware
exports.verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization;
    
    if (!token) {
      return res.status(401).json({ error: "Access denied. No token provided." });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    req.user = decoded;
    
    // Fetch full user details
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }
    
    req.userDetails = user;
    next();
  } catch (error) {
    console.error("Auth error:", error);
    return res.status(401).json({ error: "Invalid token." });
  }
};

// Check role middleware
exports.checkRole = (allowedRoles) => {
  return (req, res, next) => {
    try {
      // Get role from either userDetails or decoded token
      const userRole = req.userDetails?.role || req.user?.role;
      
      if (!userRole) {
        return res.status(403).json({ error: "Access denied. No role assigned." });
      }
      
      if (!allowedRoles.includes(userRole)) {
        return res.status(403).json({ 
          error: `Access denied. ${userRole} role not authorized. Required: ${allowedRoles.join(', ')}` 
        });
      }
      
      next();
    } catch (error) {
      console.error("Role check error:", error);
      return res.status(500).json({ error: "Error checking role permissions" });
    }
  };
};

// Check if user is admin
exports.isAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: "Admin access required" });
    }
    next();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Check if user is staff or admin
exports.isStaffOrAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || (user.role !== 'staff' && user.role !== 'admin' && user.role !== 'faculty')) {
      return res.status(403).json({ error: "Staff or Admin access required" });
    }
    next();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};