const bcrypt = require("bcryptjs");
const User = require("../models/user");

const registerUser = async (userData) => {
  const { name, email, password } = userData;

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new Error("Email already registered.");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role: "user",
  });

  return user;
};

const loginUser = async (email, password) => {
  const user = await User.findOne({ email });

  if (!user) {
    throw new Error("Invalid email or password.");
  }

  if (!user.isActive) {
    throw new Error("Your account has been deactivated.");
  }

  const isPasswordCorrect = await bcrypt.compare(password, user.password);

  if (!isPasswordCorrect) {
    throw new Error("Invalid email or password.");
  }

  return user;
};

const findUserByEmail = async (email) => {
  return await User.findOne({ email });
};

const findUserById = async (id) => {
  return await User.findById(id);
};

const comparePassword = async (password, hashedPassword) => {
  return await bcrypt.compare(password, hashedPassword);
};

const getAllUsers = async () => {
  return await User.find().select("-password").sort({ createdAt: -1 });
};

const updateProfile = async (userId, userData) => {
  const { name, email } = userData;

  const existingUser = await User.findOne({
    email,
    _id: { $ne: userId },
  });

  if (existingUser) {
    throw new Error("Email already in use.");
  }

  return await User.findByIdAndUpdate(
    userId,
    {
      name,
      email,
    },
    {
      new: true,
      runValidators: true,
    },
  ).select("-password");
};

const updatePassword = async (userId, currentPassword, newPassword) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new Error("User not found.");
  }

  const isPasswordCorrect = await bcrypt.compare(
    currentPassword,
    user.password,
  );

  if (!isPasswordCorrect) {
    throw new Error("Current password is incorrect.");
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  user.password = hashedPassword;

  await user.save();

  return user;
};

const deleteUser = async (userId) => {
  return await User.findByIdAndDelete(userId);
};

const toggleUserStatus = async (userId, isActive) => {
  return await User.findByIdAndUpdate(
    userId,
    {
      isActive,
    },
    {
      new: true,
    },
  ).select("-password");
};

module.exports = {
  registerUser,
  loginUser,
  findUserByEmail,
  findUserById,
  comparePassword,
  getAllUsers,
  updateProfile,
  updatePassword,
  deleteUser,
  toggleUserStatus,
};
