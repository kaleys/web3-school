const User = require('../models/User');

const userResolvers = {
  Query: {
    users: async () => {
      try {
        const users = await User.findAll();
        return users;
      } catch (error) {
        throw new Error('Failed to fetch users: ' + error.message);
      }
    },
    
    user: async (_, { id }) => {
      try {
        const user = await User.findByPk(id);
        if (!user) {
          throw new Error('User not found');
        }
        return user;
      } catch (error) {
        throw new Error('Failed to fetch user: ' + error.message);
      }
    },
  },

  Mutation: {
    createUser: async (_, { name, email }) => {
      try {
        const user = await User.create({ name, email });
        return user;
      } catch (error) {
        throw new Error('Failed to create user: ' + error.message);
      }
    },

    updateUser: async (_, { id, name, email }) => {
      try {
        const user = await User.findByPk(id);
        if (!user) {
          throw new Error('User not found');
        }
        
        const updateData = {};
        if (name !== undefined) updateData.name = name;
        if (email !== undefined) updateData.email = email;
        
        await user.update(updateData);
        return user;
      } catch (error) {
        throw new Error('Failed to update user: ' + error.message);
      }
    },

    deleteUser: async (_, { id }) => {
      try {
        const user = await User.findByPk(id);
        if (!user) {
          throw new Error('User not found');
        }
        
        await user.destroy();
        return true;
      } catch (error) {
        throw new Error('Failed to delete user: ' + error.message);
      }
    },
  },
};

module.exports = userResolvers;