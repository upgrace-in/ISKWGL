'use client'
import React, { useState, useEffect } from 'react';
import Header from "../../Components/Header"
import SideNav from "../../Components/SideNav"
import { useRouter } from "next/navigation"
import HandlePayment from "@/Helpers/HandlePayment"
import './checkout.css';
import { useDonation } from "@/Helpers/DonationContext";
import Foooter from "../../Components/footter"
import Floating from "@/Components/Floating";
import statesDistrictsDB from '../../Components/states_districts_db.json';
import axios from 'axios';
import { QRCodeSVG } from "qrcode.react";


export default function DonationCheckoutTest() {
    const { donationData } = useDonation();
    
    const router = useRouter()
    const [data, setData] = useState()
    const [navOpen, setNavOpen] = useState(false)
    const [formData, setFormData] = useState({
        name: '', email: '', phone: '', pan: '', dob: '',
        flatNo: '', street: '', landmark: '', pin: '', city: '', state: '', district: '', memoryOfSomeoneName:''
    });
    
    const indianStates = Object.keys(statesDistrictsDB).sort();
    const [districtOptions, setDistrictOptions] = useState([]);
    const [postalAreas, setPostalAreas] = useState([]);
    const [isLoadingPin, setIsLoadingPin] = useState(false);
    const [pinError, setPinError] = useState('');

    const [status, setStatus] = useState({})
    const [error, setError] = useState("");
    const [memoryStatus, setMemoryStatus] = useState(false)

    const [upiUrl, setUpiUrl] = useState("");
    const [upiLoading, setUpiLoading] = useState(false);
    const [upiError, setUpiError] = useState("");
    const [orderId, setOrderId] = useState("");

    const [showQRModal, setShowQRModal] = useState(false);
    const [qrExpiry, setQrExpiry] = useState(null);
    const [remainingSeconds, setRemainingSeconds] = useState(0);
    const [qrLoading, setQrLoading] = useState(false);
    const [qrError, setQrError] = useState("");

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    useEffect(() => {
        // Reset form data on page load/refresh
        setFormData({
            name: '', email: '', phone: '', pan: '', dob: '',
            flatNo: '', street: '', landmark: '', pin: '', city: '', state: '', district: '', memoryOfSomeoneName: ''
        });
        setWantsTaxBenefit(false);
        setWantsPrasadam(false);
        setWantsDob(false);
        setMemoryStatus(false);
        setError("");
        setPinError("");
    }, []);

    useEffect(() => {
        // Check if the user is coming back from an external page/refresh session
        const isReturningFromGateway = sessionStorage.getItem('visited_checkout');

        if (isReturningFromGateway) {
            // Clear the flag and force a full clean reload so the cache isn't used
            sessionStorage.removeItem('visited_checkout');
            window.location.reload();
        } else {
            // Mark that the user has loaded this page normally
            sessionStorage.setItem('visited_checkout', 'true');
        }

        // Clean up session storage if they leave normally
        const handlePageHide = () => {
            // Keep the flag if they are going to the payment gateway
            // (Optional: clear it if they navigate away to a different internal page)
        };

        window.addEventListener('pagehide', handlePageHide);
        return () => {
            window.removeEventListener('pagehide', handlePageHide);
        };
    }, []);

    // Function to handle changes and restrict phone to digits only
    const handlePhoneChange = (e) => {
        const value = e.target.value;
        // This RegEx allows only numbers and limits to 10 digits
        let cleanedValue = value.replace(/\D/g, '').slice(0, 10);
        setFormData({ ...formData, phone: cleanedValue });
        // Validation
        if (cleanedValue.length !== 10) {
            setError("Phone number must be exactly 10 digits");
        } else if (cleanedValue.startsWith('0')) {
            setError("Phone number should not start with 0");
        } else {
            setError("");
        }
    };

    // Watch state to populate districts
    useEffect(() => {
        if (formData.state && statesDistrictsDB[formData.state]) {
            setDistrictOptions(statesDistrictsDB[formData.state]);
        } else {
            setDistrictOptions([]);
        }
    }, [formData.state]);

    useEffect(() => {
        if (!donationData?.amount) return;

        const preparePayment = async () => {
            try {
                setUpiLoading(true);
                setUpiError("");

                const response = await fetch("/api/prepare-upi", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        amount: donationData.amount
                    })
                });

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Unable to prepare UPI payment"
                    );
                }

                setUpiUrl(result.respBody.upiQR);
                setOrderId(result.respBody.merchantRefNo); // Store the orderId for later use

            } catch (error) {
                console.error("UPI preparation error:", error);
                setUpiError(error.message);
            } finally {
                setUpiLoading(false);
            }
        };

        preparePayment();

    }, [donationData?.amount]);

    const triggerPincodeLookup = async (pin) => {
        if (pin.length !== 6) return;
        setIsLoadingPin(true);
        setPinError(''); // Clear previous errors
        
        try {
            const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
            const data = await res.json();

            if (data[0]?.Status === "Success" && data[0].PostOffice?.length > 0) {
                const locList = data[0].PostOffice;
                const fetchedState = locList[0].State;
                const fetchedDistrict = locList[0].District;
                
                const areas = [...new Set(locList.map(po => po.Name))];
                setPostalAreas(areas);

                const selectedCity = areas[0] || '';

                setFormData(prev => ({
                    ...prev,
                    pin: pin,
                    state: fetchedState,
                    district: fetchedDistrict,
                    city: selectedCity
                }));
            } else {
                setPinError("Invalid Pincode. Please check and try again.");
                setPostalAreas([]);
                setFormData(prev => ({
                    ...prev,
                    state: '',
                    district: '',
                    city: ''
                }));
            }
        } catch (err) {
            console.error('Failed to resolve pin code via external network.');
            setPinError('Could not verify pincode. Check network.');
        } finally {
            setIsLoadingPin(false);
        }
    };

    const handlePinChange = (e) => {
        setPinError('');
        const val = e.target.value.replace(/\D/g, '').slice(0, 6);
        setFormData(prev => ({ ...prev, pin: val }));
        if (val.length === 6) triggerPincodeLookup(val);
    };

    const increaseDots = () => {
        setStatus({ message: "Processing Payment.", disabled: true })
        setTimeout(() => {
            setStatus({ message: "Processing Payment..", disabled: true })
            setTimeout(() => {
                setStatus({ message: "Processing Payment...", disabled: true })
            }, 150)
        }, 150)
    }
    const checkdob = async (dict, propertyName) => {
        if (propertyName === 'dob') {
            const selectedDate = new Date(dict[propertyName])
            const currentDate = new Date()
            console.log(selectedDate, currentDate)
            if (selectedDate > currentDate)
                throw { error: "Invalid DOB!" }
        }
    }

    const [isLoading, setIsLoading] = useState(false);

    // Popup Modal State
    const [popup, setPopup] = useState({ isOpen: false, title: '', message: '' });

    const showErrorPopup = (message, title = "Technical Issue") => {
        setPopup({ isOpen: true, title, message });
    };

    const closePopup = () => {
        setPopup({ isOpen: false, title: '', message: '' });
        window.location.reload(); // Refreshes the page automatically
    };

    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;

        return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    };

    useEffect(() => {
        if (!showQRModal || !qrExpiry) return;

        const updateTimer = () => {
            const remaining = Math.max(
                0,
                Math.ceil((qrExpiry - Date.now()) / 1000)
            );

            setRemainingSeconds(remaining);
        };

        updateTimer();

        const timer = setInterval(updateTimer, 1000);

        return () => clearInterval(timer);
    }, [showQRModal, qrExpiry]);

    const handleDesktopUPI = async (data, upiUrl) => {
        setShowQRModal(true);
        setQrLoading(true);
        setQrError("");

        try {
            setQrAmount(Number(data.amount));

            // Five-minute application countdown
            setQrExpiry(Date.now() + 5 * 60 * 1000);

        } catch (error) {
            console.error("UPI QR Error:", error);
            setQrError("Unable to generate QR code. Please try again.");
        } finally {
            setQrLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault()
        setIsLoading(true);
        let finalData = {}
        // combining maultiple parts of address to make one final
        const addressParts = [
            formData.flatNo, 
            formData.street, 
            formData.landmark, 
            formData.district,
            formData.city, 
            formData.state
        ].filter(part => part && part.trim() !== "");
        const completeAddress = `${addressParts.join(', ')}`

        const address_split = {
            "addressLine1" : formData.flatNo,
            "addressLine2" : formData.street + " , " + formData.landmark,
            "pinCode" : formData.pin,
            "city" : formData.city,
            "district" : formData.district,
            "state": formData.state
        }

        // making final data to be parsed to server
        const submissionData = {
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            dob: formData.dob,
            pan: formData.pan,
            address: completeAddress, // The combined variable
            pin: formData.pin,
            amount: donationData.amount, // From your Context
            donationType: donationData.reason,
            seva: donationData.seva,
            memoryOfSomeoneName: formData.memoryOfSomeoneName,
            fulladdress: address_split,
            orderId: orderId // Include the orderId generated earlier
        };
        console.log("Passing this to the final function:", submissionData);
        Object.entries(submissionData).forEach(([property, value]) => {
            finalData[property] = value;
        });

        const paymentMethod = e.nativeEvent.submitter?.value;

        try {
            if (finalData['phone'].length !== 10) {
                setError("Phone number must be exactly 10 digits");
                return;
            }

            if (finalData['phone'].startsWith('0')) {
                setError("Phone number should not start with 0");
                return;
            }

            setError("");
            if (!parseFloat(finalData['amount']) > 0) throw { error: "Invalid Amount !!!" }
            await checkdob(finalData, 'dob').catch(e => { throw e })

            // ALL INPUTS are correct... Start showing progress
            let intern = setInterval(() => {
                increaseDots()
            }, 500)

            finalData['orderId'] = orderId; // Ensure the orderId is included in the final data

            fetch('/api/createDonation/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(finalData),
                keepalive: true // Crucial: allows request to complete even after page unloads
            });

            if(paymentMethod === "upi") {
                const isMobile = window.matchMedia("(max-width: 768px)").matches;
                if (upiUrl) {
                    if (isMobile) {
                        // PATH 1: Mobile - Launch UPI app chooser
                        window.location.href = upiUrl; 
                    } else {
                        // PATH 2: Desktop - Generate and display QR
                        await handleDesktopUPI(finalData, upiUrl);
                    }
                }
            }

            if (paymentMethod === "cards"){
                const response = await fetch('/api/payment_testing', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(finalData) // Send the data to your server
                });
                const data = await response.json();
                if (response.ok) {
                    console.log("Success! Bank says:", data);

                    const tranCtx = data.tranCtx || "abcd"; 
                
                    // 2. Construct the redirect URL
                    const redirectUrl = `https://pgpay.icici.bank.in/pg/api/v2/authRedirect?tranCtx=${tranCtx}`;

                    window.location.href = redirectUrl; // Redirect to the ICICI payment page
                }
                else{
                    // console.error("Payment failed to initiate:", data1);
                    setStatus({ message: "Payment initialization failed", disabled: false });
                }

            }

        } catch (e) {
            setStatus({ ...e, default: false })
        } finally {
            setIsLoading(false);
        }
        
    }
    const [wantsTaxBenefit, setWantsTaxBenefit] = useState(false);
    const [wantsPrasadam, setWantsPrasadam] = useState(false);

    // Inline Styles for Quick Integration (Can be replaced with Tailwind CSS)
    const modalStyles = {
        overlay: {
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
        },
        modal: {
            backgroundColor: '#fff',
            padding: '24px',
            borderRadius: '8px',
            maxWidth: '400px',
            width: '90%',
            textAlign: 'center',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        },
        title: {
            margin: '0 0 12px 0',
            color: '#d9534f',
            fontSize: '20px',
        },
        message: {
            margin: '0 0 20px 0',
            color: '#333',
            fontSize: '15px',
            lineHeight: '1.4',
        },
        button: {
            backgroundColor: '#d9534f',
            color: '#fff',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 'bold',
        }
    };
    const [wantsDob, setWantsDob] = useState(false);

    return (
        <>
        {/* <Header handleNav={() => setNavOpen(!navOpen)} />
        <SideNav openNav={navOpen ? "open-nav" : ""} handleNav={() => setNavOpen(!navOpen)} /> */}
        <HandlePayment data={data} />
        <div className="checkout-page">
            <div className="checkout-container">
                
                {/* Left Side: Summary & Image */}
                <div className="summary-section" style={{ backgroundImage: `url('/donateForIMGs/Kartik_month/Yasoda-damodara.jpg')` }}>
                    <div className="summary-overlay">
                        {/* <img src="/logo.png" alt="ISKCON Logo" className="checkout-logo" /> */}
                        <div className="summary-content">
                            <p className="summary-sub">You are making a difference</p>
                            <h2 className="summary-main">Donate ₹{donationData.amount} for {donationData.reason}</h2>
                        </div>
                    </div>
                </div>

                {/* Right Side: Detailed Form */}
                <div className="form-section">
                    <h2 className="form-title">Complete Your Donation Details</h2>
                    <p className="helper-text">
                        <b>*Please Note:</b> Complete Address with PIN-Code and PAN is mandatory for an 80G Receipt.
                    </p>
                    
                    <form className="checkout-form" onSubmit={(e) => handleSubmit(e)}>
                        {/* 1. Personal Information */}
                        <div className="form-group-title">1. Personal Information *</div>
                        <div className="form-row">
                            <input type="text" name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} required />
                            <input type="email" name="email" placeholder="Email Address" onChange={handleChange} required />
                        </div>
                        <div className="form-row">
                            <input type="tel" name="phone" placeholder="Mobile Number" onChange={handlePhoneChange} required />
                            {error && <p style={{ color: "red" }}>{error}</p>}
                        </div>

                        {/* Checkbox 2 & Section 3: Date of Birth */}
                        <div className="checkout-form" style={{ marginTop: "15px" }}>
                            <div
                                className="checkbox-item"
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "8px",
                                    marginBottom: "8px",
                                }}
                            >
                                <input
                                    type="checkbox"
                                    id="includeDob"
                                    checked={wantsDob}
                                    onChange={(e) => setWantsDob(e.target.checked)}
                                />

                                <label htmlFor="includeDob">
                                    I would like to provide my Date of Birth
                                </label>
                            </div>

                            {wantsDob && (
                                <div
                                    className="checkout-form"
                                    style={{ marginBottom: "15px" }}
                                >
                                    <div className="form-group-title">
                                        2. Date of Birth
                                    </div>

                                    <input
                                        type="date"
                                        name="dob"
                                        value={formData.dob ?? ""}
                                        onChange={handleChange}
                                        className="date-input"
                                        required={wantsDob}
                                    />
                                </div>
                            )}
                        </div>

                        {/* Checkbox 1 & Section 2: Tax Benefits */}
                        <div className="checkout-form" style={{ marginTop: "15px" }}>
                            <div className="checkbox-item" style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                                <input 
                                    type="checkbox" 
                                    id="taxBenefit" 
                                    checked={wantsTaxBenefit} 
                                    onChange={(e) => setWantsTaxBenefit(e.target.checked)} 
                                />
                                <label htmlFor="taxBenefit">I would like to avail tax benefits under 80G</label>
                            </div>

                            {wantsTaxBenefit && (
                                <div className="checkout-form" style={{marginBottom: "15px" }}>
                                    <div className="form-group-title">2. Tax Benefits (80G)</div>
                                    <input 
                                        type="text" 
                                        name="pan" 
                                        placeholder="PAN Number" 
                                        className="pan-input" 
                                        onChange={handleChange} 
                                        required={wantsTaxBenefit}
                                    />
                                </div>
                            )}
                        </div>

                        {/* Checkbox 2 & Section 3: Detailed Address */}
                        <div className="checkout-form" style={{ marginTop: "10px" }}>
                            <div className="checkbox-item" style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                                <input 
                                    type="checkbox" 
                                    id="prasadam" 
                                    checked={wantsPrasadam} 
                                    onChange={(e) => setWantsPrasadam(e.target.checked)} 
                                />
                                <label htmlFor="prasadam">I would like to receive Maha Prasadam (only within India)</label>
                            </div>

                            {wantsPrasadam && (
                                <div className="checkout-form" style={{marginBottom: "15px" }}>
                                    <div className="form-group-title">3. Detailed Address</div>
                                    <div className="form-row">
                                        <input type="text" name="flatNo" placeholder="Flat/Door No." onChange={handleChange} required={wantsPrasadam} />
                                        <input type="text" name="street" placeholder="Building/Society" onChange={handleChange} required={wantsPrasadam} />
                                    </div>
                                    <input type="text" name="landmark" placeholder="Road/Area/Landmark" onChange={handleChange} required={wantsPrasadam} />
                                    <div className="form-row">
                                        <div className="pincode-wrapper">
                                            <input type="text" name="pin" maxLength="6" value={formData.pin} onChange={handlePinChange} placeholder="Pincode" required={wantsPrasadam} />
                                            {isLoadingPin && <span className="pincode-loading">...</span>}
                                            {pinError && <div className="pincode-error">{pinError}</div>}
                                        </div>
                                        <select name="state" value={formData.state} onChange={handleChange} required={wantsPrasadam}>
                                            <option value="">Select State</option>
                                            {indianStates.map(state => (
                                                <option key={state} value={state}>{state}</option>
                                            ))}
                                        </select>
                                        <select name="district" value={formData.district} onChange={handleChange} disabled={!formData.state} required={wantsPrasadam}>
                                            <option value="">{formData.state ? "Select District" : "Select a state first"}</option>
                                            {districtOptions.map(district => (
                                                <option key={district} value={district}>{district}</option>
                                            ))}
                                        </select>
                                        <select name="city" value={formData.city} onChange={handleChange} disabled={postalAreas.length === 0} required={wantsPrasadam}>
                                            <option value="">{formData.pin.length === 6 ? "Select Postal Area" : "Enter pincode first"}</option>
                                            {postalAreas.map(area => (
                                                <option key={area} value={area}>{area}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Occasion / Memory Option */}
                        <div className="form-row" style={{ marginTop: "15px" }}>
                            <div className="maemorystatus">
                                <input type="checkbox" onChange={() => setMemoryStatus(old => !old)} id="memoryOfSomeone" />
                                <label htmlFor="memoryOfSomeone">
                                    This Donation in the memory/honor of someone or performed on a specific occasion
                                </label>
                            </div>

                            {memoryStatus && (
                                <input type="text" name="memoryOfSomeoneName" placeholder="Name" onChange={handleChange} required />
                            )}
                        </div>

                        {/* Submit Button */}
                        {/* <button type="submit" className="final-donate-btn" disabled={isLoading}>
                            {isLoading ? (
                                <div className="dot-spinner">
                                    <div className="dot dot-1"></div>
                                    <div className="dot dot-2"></div>
                                    <div className="dot dot-3"></div>
                                </div>
                            ) : (
                                "COMPLETE DONATION & GET 80G RECEIPT"
                            )}
                        </button> */}

                        {/* Payment Options */}
                        <div className="payment-options">

                            {/* Option 1: UPI */}
                            <button
                                type="submit"
                                name="paymentMethod"
                                value="upi"
                                className="payment-option-btn upi-option"
                                disabled={isLoading}
                            >
                                {/* <span className="payment-option-title">Pay using UPI</span> */}
                                <span className="payment-option-title">
                                    <span className="mobile-payment-text">
                                        Pay Using PhonePe / GPay / Paytm
                                    </span>
                                    <span className="desktop-payment-text">
                                        Generate QR Code
                                    </span>
                                </span>
                            </button>

                            {/* Option 2: Cards / Net Banking */}
                            <button
                                type="submit"
                                name="paymentMethod"
                                value="cards"
                                className="payment-option-btn card-option"
                                disabled={isLoading}
                            >
                                <span className="payment-option-title">
                                    Pay Using Cards / Net Banking
                                </span>
                            </button>

                        </div>

                        <p><b>Note:</b> If you face any issues while making the donation, please contact on <a href="https://wa.me/919121630614" target="_blank" style={{color:"blue"}}>+919121630614</a></p>
                    </form>
                </div>

            </div>
            {/* Custom Modal Popup */}
            {popup.isOpen && (
                <div style={modalStyles.overlay}>
                    <div style={modalStyles.modal}>
                        <h3 style={modalStyles.title}>{popup.title}</h3>
                        <p style={modalStyles.message}>{popup.message}</p>
                        <button style={modalStyles.button} onClick={closePopup}>
                            OK
                        </button>
                    </div>
                </div>
            )}

            {showQRModal && (
                <div className="qr-modal-overlay">
                    <div className="qr-modal">

                        <button
                            className="qr-close-btn"
                            onClick={() => setShowQRModal(false)}
                        >
                            ×
                        </button>

                        <h2>Complete Your Donation</h2>

                        <p className="qr-subtitle">
                            Scan this QR code using any UPI app
                        </p>

                        {qrLoading ? (
                            <div className="qr-loading">
                                <div className="dot-spinner">
                                    <div className="dot dot-1"></div>
                                    <div className="dot dot-2"></div>
                                    <div className="dot dot-3"></div>
                                </div>
                                <p>Generating your secure QR code...</p>
                            </div>
                        ) : qrError ? (
                            <div className="qr-error">
                                <p>{qrError}</p>
                                <button onClick={() => setShowQRModal(false)}>
                                    Close
                                </button>
                            </div>
                        ) : upiUrl ? (
                            <>
                                <div className="qr-code-container">
                                    <QRCodeSVG
                                        value={upiUrl}
                                        size={220}
                                        level="H"
                                        includeMargin={true}
                                    />
                                </div>

                                <div className="qr-amount">
                                    ₹{qrAmount.toLocaleString("en-IN")}
                                </div>

                                <p className="qr-amount-label">
                                    Donation Amount
                                </p>

                                <div className="qr-timer">
                                    <span>Time remaining</span>

                                    <strong>
                                        {formatTime(remainingSeconds)}
                                    </strong>
                                </div>

                                {remainingSeconds === 0 ? (
                                    <p className="qr-expired">
                                        QR payment session expired.
                                        Please generate a new QR code.
                                    </p>
                                ) : (
                                    <p className="qr-instruction">
                                        Open your UPI app and scan the QR code
                                        to complete your donation.
                                    </p>
                                )}
                            </>
                        ) : null}

                        <button
                            className="qr-cancel-btn"
                            onClick={() => setShowQRModal(false)}
                        >
                            Close
                        </button>

                    </div>
                </div>
            )}
        </div>
        <Foooter />  
        <Floating /> 
        </>
    );
}