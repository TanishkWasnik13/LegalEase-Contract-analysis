export function getInitials(name = '') {
  return name
    .split(' ')
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export function sanitizeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    role: user.role,
    initials: getInitials(user.name),
    authMethods: {
      password: Boolean(user.passwordHash),
      google: Boolean(user.googleId),
    },
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

