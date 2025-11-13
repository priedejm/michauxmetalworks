import React from "react";
import { Button, Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, useDisclosure, Input, Textarea } from "@heroui/react";
import { Icon } from "@iconify/react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { motion } from "framer-motion";
import AnimatedElement from "../components/AnimatedElement";
import { ref, onValue, update } from "firebase/database";
import { db } from '../firebase';

// Product type definition - no price needed
interface Product {
  id: number;
  name: string;
  description: string;
  image: string;
}

// Quote request item
interface QuoteItem extends Product {
  quantity: number;
  notes?: string;
}

// Customer info type definition
interface CustomerInfo {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  additionalNotes: string;
}

const StorePage: React.FC = () => {
  // Sample store products - no prices
  const products: Product[] = [
    {
      id: 1,
      name: "Double Step Boot Brush",
      description: "Keep your boots clean on the go with this heavy-duty, hitch-mounted boot brush—perfect for outdoor adventures, work sites, and muddy trails.",
      image: "/assets/bootBrush.jpg"
    },
    {
      id: 2,
      name: "Outboard Stand",
      description: "Securely store and effortlessly move your outboards with this durable, space-saving stand designed for permanent storage and easy mobility.",
      image: "/assets/Outboard Stands Primed.jpeg"
    },
    {
      id: 3,
      name: "Travertine Side Table",
      description: "Handcrafted custom metal side table for indoor or outdoor use.",
      image: "/assets/MM Side Table.jpeg"
    },
  ];

  // State for quote items
  const [quoteItems, setQuoteItems] = React.useState<QuoteItem[]>([]);
  const [showQuoteRequest, setShowQuoteRequest] = React.useState(false);
  const [showQuoteForm, setShowQuoteForm] = React.useState(false);
  const { isOpen, onOpen, onClose, onOpenChange } = useDisclosure();

  // Customer info state
  const [customerInfo, setCustomerInfo] = React.useState<CustomerInfo>({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    additionalNotes: ''
  });

  // Form validation state
  const [errors, setErrors] = React.useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Add item to quote request
  const addToQuote = (product: Product) => {
    setQuoteItems(prevItems => {
      const existingItem = prevItems.find(item => item.id === product.id);
      
      if (existingItem) {
        return prevItems.map(item => 
          item.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      } else {
        return [...prevItems, { ...product, quantity: 1, notes: '' }];
      }
    });
  };

  // Remove item from quote request
  const removeFromQuote = (productId: number) => {
    setQuoteItems(prevItems => prevItems.filter(item => item.id !== productId));
  };

  // Update item quantity
  const updateQuantity = (productId: number, newQuantity: number) => {
    if (newQuantity < 1) return;
    
    setQuoteItems(prevItems => 
      prevItems.map(item => 
        item.id === productId 
          ? { ...item, quantity: newQuantity } 
          : item
      )
    );
  };

  // Update item notes
  const updateItemNotes = (productId: number, notes: string) => {
    setQuoteItems(prevItems => 
      prevItems.map(item => 
        item.id === productId 
          ? { ...item, notes: notes } 
          : item
      )
    );
  };

  // Handle customer info input change
  const handleCustomerInfoChange = (field: keyof CustomerInfo, value: string) => {
    setCustomerInfo(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Validate form
  const validateForm = () => {
    const requiredFields = ['name', 'email', 'phone'];
    const newErrors: Record<string, boolean> = {};
    
    requiredFields.forEach(field => {
      if (!customerInfo[field as keyof CustomerInfo].trim()) {
        newErrors[field] = true;
      }
    });

    // Email validation
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (customerInfo.email && !emailPattern.test(customerInfo.email)) {
      newErrors.email = true;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Proceed to quote form
  const proceedToQuoteForm = () => {
    setShowQuoteForm(true);
    setShowQuoteRequest(false);
  };

  // Go back to quote request
  const backToQuoteRequest = () => {
    setShowQuoteForm(false);
    setShowQuoteRequest(true);
  };

  // Submit quote request
  const submitQuoteRequest = () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    
    // Fire and forget - send the quote request without waiting
    try {
      const countRef = ref(db, 'websiteCountMichaux');
      let currentCount = 0;

      // Get current count from Firebase
      onValue(countRef, (snapshot) => {
        currentCount = snapshot.val() || 0;
      }, { onlyOnce: true });

      // Create quote request summary
      const quoteRequestSummary = quoteItems.map(item => {
        let itemText = `${item.name} x${item.quantity}`;
        if (item.notes) {
          itemText += `\nNotes: ${item.notes}`;
        }
        return itemText;
      }).join('\n\n');
      
      let fullQuoteRequest = `Quote Request Items:\n\n${quoteRequestSummary}`;
      
      if (customerInfo.additionalNotes) {
        fullQuoteRequest += `\n\nAdditional Notes:\n${customerInfo.additionalNotes}`;
      }

      const fullAddress = customerInfo.address && customerInfo.city && customerInfo.state && customerInfo.zipCode 
        ? `${customerInfo.address}, ${customerInfo.city}, ${customerInfo.state} ${customerInfo.zipCode}`
        : 'Address not provided';

      // Fire and forget the quote request email
      fetch('https://ludoapi-2024.onrender.com/contactStoreMichaux', {
        method: 'POST',
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          passphrase: "huyter",
          name: customerInfo.name,
          email: customerInfo.email,
          number: customerInfo.phone,
          subject: `Quote Request #${currentCount}`,
          address: fullAddress,
          orderSummary: fullQuoteRequest
        }),
      }).catch(error => {
        console.error('Error sending quote request:', error);
      });

      // Update Firebase counter
      const updates: any = {};
      updates['/websiteCountMichaux'] = currentCount + 1;
      update(ref(db), updates).catch(error => {
        console.error('Error updating Firebase:', error);
      });
    } catch (error) {
      console.error('Error with quote request processing:', error);
    }

    // Wait 1.5 seconds then show success
    setTimeout(() => {
      setIsSubmitting(false);
      onOpen();
      setQuoteItems([]);
      setShowQuoteForm(false);
      setCustomerInfo({
        name: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        state: '',
        zipCode: '',
        additionalNotes: ''
      });
      setErrors({});
    }, 1500);
  };

  return (
    <div className="relative min-h-screen">
      {/* Fixed Background Image - Same as Home */}
      <div className="fixed top-0 left-0 w-full h-full z-[-1]">
        <div 
          className="absolute inset-0 w-full h-full bg-cover bg-center"
          style={{ 
            backgroundImage: `
              linear-gradient(to bottom, 
                rgba(0, 0, 0, 0.5) 0%, 
                rgba(0, 0, 0, 0.15) 30%, 
                rgba(0, 0, 0, 0.05) 60%,
                rgba(0, 0, 0, 0.3) 100%
              ),
              url('./assets/lowcountry3.webp')
            `
          }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Navbar */}
        <Navbar />
        
        {/* Store Content with Beige Background */}
        <div className="bg-[#f0ebd8] mt-8 flex-grow">
          <div className="container mx-auto py-12 px-4">
            <AnimatedElement className="flex justify-between items-center mb-8">
              <div>
                <h1 className="text-4xl font-bold">Shop</h1>
                <p className="text-gray-600">Custom metalwork products - Contact us for pricing</p>
              </div>
              <Button 
                color="primary" 
                variant="flat"
                onPress={() => setShowQuoteRequest(!showQuoteRequest)}
                className="flex items-center gap-2"
              >
                <Icon icon="lucide:clipboard-list" className="w-5 h-5" />
                <span>Quote Request ({quoteItems.reduce((sum, item) => sum + item.quantity, 0)})</span>
              </Button>
            </AnimatedElement>
            
            <div className="flex flex-col md:flex-row gap-8">
              {/* Products Grid */}
              <div className={`${(showQuoteRequest || showQuoteForm) ? 'hidden md:block md:w-2/3' : 'w-full'}`}>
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
                          <div className="mt-4">
                            <Button 
                              color="primary" 
                              onPress={() => addToQuote(product)}
                              className="w-full flex items-center gap-2"
                              size="sm"
                            >
                              <Icon icon="lucide:clipboard-plus" className="w-4 h-4" />
                              Request Quote
                            </Button>
                          </div>
                        </div>
                      </motion.div>
                    </AnimatedElement>
                  ))}
                </div>
              </div>
              
              {/* Quote Request List */}
              {showQuoteRequest && !showQuoteForm && (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4 }}
                  className="w-full md:w-1/3 bg-white rounded-lg shadow-md p-6"
                >
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Quote Request</h2>
                    <Button 
                      isIconOnly 
                      variant="light" 
                      onPress={() => setShowQuoteRequest(false)}
                      className="md:hidden"
                    >
                      <Icon icon="lucide:x" className="w-5 h-5" />
                    </Button>
                  </div>
                  
                  {quoteItems.length === 0 ? (
                    <div className="text-center py-8">
                      <Icon icon="lucide:clipboard-list" className="w-16 h-16 mx-auto text-gray-300" />
                      <p className="text-gray-500 mt-4">No items in quote request</p>
                      <p className="text-sm text-gray-400 mt-2">Add products to request a quote</p>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-4 max-h-[400px] overflow-y-auto">
                        {quoteItems.map(item => (
                          <div key={item.id} className="border border-gray-200 rounded-lg p-4">
                            <div className="flex gap-4">
                              <img 
                                src={item.image} 
                                alt={item.name} 
                                className="w-20 h-20 object-cover rounded"
                              />
                              <div className="flex-1">
                                <h3 className="font-semibold">{item.name}</h3>
                                <div className="flex items-center mt-2">
                                  <Button 
                                    isIconOnly 
                                    size="sm" 
                                    variant="flat"
                                    onPress={() => updateQuantity(item.id, item.quantity - 1)}
                                  >
                                    <Icon icon="lucide:minus" className="w-4 h-4" />
                                  </Button>
                                  <span className="mx-2 text-sm">Qty: {item.quantity}</span>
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
                                onPress={() => removeFromQuote(item.id)}
                              >
                                <Icon icon="lucide:trash-2" className="w-4 h-4" />
                              </Button>
                            </div>
                            
                            {/* Notes for this item */}
                            <Textarea
                              placeholder="Special requests or modifications for this item..."
                              value={item.notes || ''}
                              onValueChange={(value) => updateItemNotes(item.id, value)}
                              className="mt-3"
                              size="sm"
                              minRows={2}
                            />
                          </div>
                        ))}
                      </div>
                      
                      <div className="mt-6 pt-4 border-t">
                        <div className="text-center mb-4">
                          <p className="text-sm text-gray-600">
                            {quoteItems.reduce((sum, item) => sum + item.quantity, 0)} item(s) in request
                          </p>
                        </div>
                        <Button 
                          color="primary" 
                          className="w-full"
                          onPress={proceedToQuoteForm}
                        >
                          <Icon icon="lucide:send" className="w-4 h-4 mr-2" />
                          Request Quote
                        </Button>
                      </div>
                    </>
                  )}
                </motion.div>
              )}

              {/* Quote Request Form */}
              {showQuoteForm && (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4 }}
                  className="w-full md:w-1/3 bg-white rounded-lg shadow-md p-6"
                >
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Request Quote</h2>
                    <Button 
                      isIconOnly 
                      variant="light" 
                      onPress={backToQuoteRequest}
                    >
                      <Icon icon="lucide:arrow-left" className="w-5 h-5" />
                    </Button>
                  </div>

                  {/* Quote Summary */}
                  <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                    <h3 className="font-semibold mb-2">Quote Request Summary</h3>
                    {quoteItems.map(item => (
                      <div key={item.id} className="text-sm mb-2">
                        <div className="flex justify-between font-medium">
                          <span>{item.name}</span>
                          <span>Qty: {item.quantity}</span>
                        </div>
                        {item.notes && (
                          <p className="text-gray-600 text-xs mt-1">Notes: {item.notes}</p>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Customer Information Form */}
                  <div className="space-y-4 max-h-[500px] overflow-y-auto">
                    <h3 className="font-semibold">Contact Information</h3>
                    
                    <Input
                      label="Full Name"
                      placeholder="Enter your full name"
                      value={customerInfo.name}
                      onValueChange={(value) => handleCustomerInfoChange('name', value)}
                      isInvalid={errors.name}
                      errorMessage={errors.name ? "Name is required" : ""}
                      isRequired
                    />

                    <Input
                      label="Email"
                      type="email"
                      placeholder="Enter your email"
                      value={customerInfo.email}
                      onValueChange={(value) => handleCustomerInfoChange('email', value)}
                      isInvalid={errors.email}
                      errorMessage={errors.email ? "Please enter a valid email" : ""}
                      isRequired
                    />

                    <Input
                      label="Phone Number"
                      type="tel"
                      placeholder="Enter your phone number"
                      value={customerInfo.phone}
                      onValueChange={(value) => handleCustomerInfoChange('phone', value)}
                      isInvalid={errors.phone}
                      errorMessage={errors.phone ? "Phone number is required" : ""}
                      isRequired
                    />

                    <h3 className="font-semibold pt-4">Delivery Address (Optional)</h3>

                    <Input
                      label="Street Address"
                      placeholder="Enter your street address"
                      value={customerInfo.address}
                      onValueChange={(value) => handleCustomerInfoChange('address', value)}
                    />

                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        label="City"
                        placeholder="City"
                        value={customerInfo.city}
                        onValueChange={(value) => handleCustomerInfoChange('city', value)}
                      />

                      <Input
                        label="State"
                        placeholder="State"
                        value={customerInfo.state}
                        onValueChange={(value) => handleCustomerInfoChange('state', value)}
                      />
                    </div>

                    <Input
                      label="ZIP Code"
                      placeholder="Enter ZIP code"
                      value={customerInfo.zipCode}
                      onValueChange={(value) => handleCustomerInfoChange('zipCode', value)}
                    />

                    <Textarea
                      label="Additional Notes"
                      placeholder="Any additional details, custom requirements, or questions..."
                      value={customerInfo.additionalNotes}
                      onValueChange={(value) => handleCustomerInfoChange('additionalNotes', value)}
                      minRows={3}
                    />
                  </div>

                  <div className="flex gap-2 mt-6">
                    <Button 
                      variant="bordered"
                      onPress={backToQuoteRequest}
                      className="flex-1"
                    >
                      Back
                    </Button>
                    <Button 
                      color="primary"
                      onPress={submitQuoteRequest}
                      isLoading={isSubmitting}
                      className="flex-1"
                    >
                      {isSubmitting ? 'Submitting...' : 'Submit Request'}
                    </Button>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>
        
        {/* Quote Confirmation Modal */}
        <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
          <ModalContent>
            {(onClose) => (
              <>
                <ModalHeader className="flex flex-col gap-1">Quote Request Submitted!</ModalHeader>
                <ModalBody>
                  <div className="flex flex-col items-center">
                    <div className="bg-green-100 p-3 rounded-full">
                      <Icon icon="lucide:check" className="w-8 h-8 text-green-500" />
                    </div>
                    <p className="text-center mt-4">
                      Thank you for your quote request! We have received your information and will contact you within 24 hours with pricing and availability details.
                    </p>
                  </div>
                </ModalBody>
                <ModalFooter>
                  <Button color="primary" onPress={onClose}>
                    Continue Browsing
                  </Button>
                </ModalFooter>
              </>
            )}
          </ModalContent>
        </Modal>
        
        <Footer />
      </div>
    </div>
  );
};

export default StorePage;