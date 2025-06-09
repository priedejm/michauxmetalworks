import React from "react";
import { Button, Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, useDisclosure } from "@heroui/react";
import { Icon } from "@iconify/react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { motion } from "framer-motion";
import AnimatedElement from "../components/AnimatedElement";

// Product type definition
interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
}

// Cart item type definition
interface CartItem extends Product {
  quantity: number;
}

const StorePage: React.FC = () => {
  // Sample store products
  const products: Product[] = [
    {
      id: 1,
      name: "Custom Metal Side Table",
      description: "Handcrafted metal side table with wooden top",
      price: 249.99,
      image: "https://img.heroui.chat/image/furniture?w=500&h=400&u=table-1"
    },
    {
      id: 2,
      name: "Industrial Coffee Table",
      description: "Steel frame coffee table with reclaimed wood top",
      price: 399.99,
      image: "https://img.heroui.chat/image/furniture?w=400&h=500&u=table-2"
    },
    {
      id: 3,
      name: "Metal Plant Stand",
      description: "Modern metal plant stand for indoor or outdoor use",
      price: 89.99,
      image: "https://img.heroui.chat/image/furniture?w=450&h=350&u=stand-1"
    },
    {
      id: 4,
      name: "Custom Metal Shelf",
      description: "Wall-mounted industrial style shelf with 3 tiers",
      price: 179.99,
      image: "https://img.heroui.chat/image/furniture?w=400&h=500&u=shelf-1"
    },
    {
      id: 5,
      name: "Metal Desk",
      description: "Industrial style desk with steel frame and wooden top",
      price: 499.99,
      image: "https://img.heroui.chat/image/furniture?w=500&h=350&u=desk-1"
    },
    {
      id: 6,
      name: "Custom Fire Pit",
      description: "Handcrafted metal fire pit for outdoor gatherings",
      price: 349.99,
      image: "https://img.heroui.chat/image/places?w=400&h=450&u=firepit-1"
    }
  ];

  // State for cart items
  const [cartItems, setCartItems] = React.useState<CartItem[]>([]);
  const [showCart, setShowCart] = React.useState(false);
  const { isOpen, onOpen, onClose, onOpenChange } = useDisclosure();

  // Add item to cart
  const addToCart = (product: Product) => {
    setCartItems(prevItems => {
      const existingItem = prevItems.find(item => item.id === product.id);
      
      if (existingItem) {
        return prevItems.map(item => 
          item.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      } else {
        return [...prevItems, { ...product, quantity: 1 }];
      }
    });
  };

  // Remove item from cart
  const removeFromCart = (productId: number) => {
    setCartItems(prevItems => prevItems.filter(item => item.id !== productId));
  };

  // Update item quantity
  const updateQuantity = (productId: number, newQuantity: number) => {
    if (newQuantity < 1) return;
    
    setCartItems(prevItems => 
      prevItems.map(item => 
        item.id === productId 
          ? { ...item, quantity: newQuantity } 
          : item
      )
    );
  };

  // Calculate total price
  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity, 
    0
  );

  // Place order
  const placeOrder = () => {
    onOpen();
    setCartItems([]);
    setShowCart(false);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <div className="bg-[#6b7280] bg-opacity-90">
        <Navbar />
      </div>
      
      <div className="container mx-auto py-12 px-4 flex-grow">
        <AnimatedElement className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold">Store</h1>
            <p className="text-gray-600">Custom metalwork products available for purchase</p>
          </div>
          <Button 
            color="primary" 
            variant="flat"
            onPress={() => setShowCart(!showCart)}
            className="flex items-center gap-2"
          >
            <Icon icon="lucide:shopping-cart" className="w-5 h-5" />
            <span>Cart ({cartItems.reduce((sum, item) => sum + item.quantity, 0)})</span>
          </Button>
        </AnimatedElement>
        
        <div className="flex flex-col md:flex-row gap-8">
          {/* Products Grid - Updated with better spacing */}
          <div className={`${showCart ? 'hidden md:block md:w-2/3' : 'w-full'}`}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-auto">
              {products.map((product, index) => (
                <AnimatedElement 
                  key={product.id} 
                  delay={0.1 * (index % 3)} 
                  animation="fadeInUp"
                >
                  <motion.div 
                    className="bg-white rounded-lg shadow-md overflow-hidden h-full flex flex-col"
                    whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)" }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="relative overflow-hidden" style={{ paddingBottom: "75%" }}>
                      <img 
                        src={product.image} 
                        alt={product.name} 
                        className="absolute top-0 left-0 w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4 flex flex-col flex-grow">
                      <h3 className="text-xl font-semibold">{product.name}</h3>
                      <p className="text-gray-600 mt-2 flex-grow">{product.description}</p>
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mt-4 gap-2">
                        <span className="text-xl font-bold">${product.price.toFixed(2)}</span>
                        <Button 
                          color="primary" 
                          onPress={() => addToCart(product)}
                          className="flex items-center gap-2 whitespace-nowrap"
                          size="sm"
                        >
                          <Icon icon="lucide:plus" className="w-4 h-4" />
                          Add to Cart
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                </AnimatedElement>
              ))}
            </div>
          </div>
          
          {/* Shopping Cart */}
          {showCart && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4 }}
              className="w-full md:w-1/3 bg-white rounded-lg shadow-md p-6"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Your Cart</h2>
                <Button 
                  isIconOnly 
                  variant="light" 
                  onPress={() => setShowCart(false)}
                  className="md:hidden"
                >
                  <Icon icon="lucide:x" className="w-5 h-5" />
                </Button>
              </div>
              
              {cartItems.length === 0 ? (
                <div className="text-center py-8">
                  <Icon icon="lucide:shopping-cart" className="w-16 h-16 mx-auto text-gray-300" />
                  <p className="text-gray-500 mt-4">Your cart is empty</p>
                </div>
              ) : (
                <>
                  <div className="space-y-4 max-h-[400px] overflow-y-auto">
                    {cartItems.map(item => (
                      <div key={item.id} className="flex gap-4 border-b pb-4">
                        <img 
                          src={item.image} 
                          alt={item.name} 
                          className="w-20 h-20 object-cover rounded"
                        />
                        <div className="flex-1">
                          <h3 className="font-semibold">{item.name}</h3>
                          <p className="text-gray-600">${item.price.toFixed(2)}</p>
                          <div className="flex items-center mt-2">
                            <Button 
                              isIconOnly 
                              size="sm" 
                              variant="flat"
                              onPress={() => updateQuantity(item.id, item.quantity - 1)}
                            >
                              <Icon icon="lucide:minus" className="w-4 h-4" />
                            </Button>
                            <span className="mx-2">{item.quantity}</span>
                            <Button 
                              isIconOnly 
                              size="sm" 
                              variant="flat"
                              onPress={() => updateQuantity(item.id, item.quantity + 1)}
                            >
                              <Icon icon="lucide:plus" className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                        <Button 
                          isIconOnly 
                          color="danger" 
                          variant="light"
                          onPress={() => removeFromCart(item.id)}
                        >
                          <Icon icon="lucide:trash-2" className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-6 pt-4 border-t">
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total:</span>
                      <span>${totalPrice.toFixed(2)}</span>
                    </div>
                    <Button 
                      color="primary" 
                      className="w-full mt-4"
                      onPress={placeOrder}
                    >
                      Place Order
                    </Button>
                  </div>
                </>
              )}
            </motion.div>
          )}
        </div>
      </div>
      
      {/* Order Confirmation Modal */}
      <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">Order Placed!</ModalHeader>
              <ModalBody>
                <div className="flex flex-col items-center">
                  <div className="bg-green-100 p-3 rounded-full">
                    <Icon icon="lucide:check" className="w-8 h-8 text-green-500" />
                  </div>
                  <p className="text-center mt-4">
                    Thank you for your order! We will contact you shortly to arrange payment and delivery details.
                  </p>
                </div>
              </ModalBody>
              <ModalFooter>
                <Button color="primary" onPress={onClose}>
                  Continue Shopping
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
      
      <Footer />
    </div>
  );
};

export default StorePage;