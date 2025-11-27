const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true, 
    trim: true,
    maxlength: 200 
  },
  content: { 
    type: String, 
    required: true,
    maxlength: 5000 
  },
  author: { 
    type: String, 
    required: true 
  },
  authorId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  likes: { 
    type: Number, 
    default: 0 
  },
  tags: [{ 
    type: String 
  }]
}, {
  timestamps: true
});

// Add index for better performance
postSchema.index({ authorId: 1, createdAt: -1 });

module.exports = mongoose.model('Post', postSchema);