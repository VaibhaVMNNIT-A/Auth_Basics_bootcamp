export type CartItem = {
  productId: number;
  quantity: number;
};

// Simple in-memory storage for carts, keyed by username
export const userCarts: Record<string, CartItem[]> = {};

export const addToCart = (username: string, productId: number) => {
  if (!userCarts[username]) {
    userCarts[username] = [];
  }

  const existingItem = userCarts[username].find(item => item.productId === productId);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    userCarts[username].push({ productId, quantity: 1 });
  }
};

export const getCart = (username: string): CartItem[] => {
  return userCarts[username] || [];
};
