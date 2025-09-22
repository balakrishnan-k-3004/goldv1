
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { ItemDetails, SellerDetails, AIAnalysisResult, Estimation, MetalType, AiMaterial, View } from '../types';
import { MARKET_RATES, TAMIL_NADU_CITIES, DEFAULT_LOCATION } from '../constants';
import { analyzeJewelryImage } from '../services/geminiService';
import { fileToBase64 } from '../utils/imageUtils';

import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Spinner from '../components/ui/Spinner';
import StepIndicator from '../components/StepIndicator';
import CheckCircleIcon from '../components/icons/CheckCircleIcon';
import XCircleIcon from '../components/icons/XCircleIcon';
import Modal from '../components/ui/Modal';
import { useLocale } from '../hooks/useLocale';
import CameraFlipIcon from '../components/icons/CameraFlipIcon';
import LocationIcon from '../components/icons/LocationIcon';
import GemIcon from '../components/icons/GemIcon';
import KaratIcon from '../components/icons/KaratIcon';
import WeightIcon from '../components/icons/WeightIcon';
import UserIcon from '../components/icons/UserIcon';
import PhoneIcon from '../components/icons/PhoneIcon';
import EmailIcon from '../components/icons/EmailIcon';
import UploadCloudIcon from '../components/icons/UploadCloudIcon';
import CameraIcon from '../components/icons/CameraIcon';


const CameraCapture: React.FC<{
  onCapture: (file: File, base64: string, mimeType: string) => void;
  onClose: () => void;
}> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState('');
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [currentDeviceIndex, setCurrentDeviceIndex] = useState(0);
  const { t } = useLocale();

  const startCamera = useCallback(async (deviceId?: string) => {
    // Stop any existing stream to release the camera before requesting a new one.
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera API not supported on this browser.');
      }
      const constraints: MediaStreamConstraints = {
        video: {
          deviceId: deviceId ? { exact: deviceId } : undefined,
          facingMode: deviceId ? undefined : { ideal: 'environment' }
        }
      };
      const newStream = await navigator.mediaDevices.getUserMedia(constraints);
      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
        // The play() call is important for some browsers to start showing the stream.
        videoRef.current.play();
      }
      setStream(newStream);
      setError('');
    } catch (err) {
      console.error("Error accessing camera:", err);
      // Provide more specific feedback to the user based on the error type.
      let errorMessage = 'Could not access the camera. Please ensure you have granted permission.';
      if (err instanceof DOMException) {
          if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
              errorMessage = 'Could not start camera. It might be in use by another application. Please close other apps using the camera and try again.';
          } else if (err.name === 'NotFoundError') {
              errorMessage = 'No camera was found on your device.';
          } else if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
              errorMessage = 'Camera permission was denied. Please grant permission in your browser settings to continue.';
          }
      }
      setError(errorMessage);
      setStream(null); // Ensure stream is null on error
    }
  }, [stream]);


  useEffect(() => {
    // On mount, start the camera with default constraints (preferring 'environment').
    // This will trigger the permission prompt.
    startCamera();

    // On unmount, stop any active stream to release the camera.
    return () => {
      stream?.getTracks().forEach(track => track.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // This effect runs only once when the component mounts.

  useEffect(() => {
    // This effect runs whenever the stream object changes. This is a reliable way
    // to populate the device list for the 'flip' functionality after permission is granted.
    if (stream) {
      navigator.mediaDevices.enumerateDevices()
        .then(devices => {
          const videoInputs = devices.filter(d => d.kind === 'videoinput');
          setVideoDevices(videoInputs);
          
          if (videoInputs.length > 1) {
            const currentTrackSettings = stream.getVideoTracks()[0].getSettings();
            if (currentTrackSettings.deviceId) {
              const currentIndex = videoInputs.findIndex(device => device.deviceId === currentTrackSettings.deviceId);
              if (currentIndex !== -1) {
                setCurrentDeviceIndex(currentIndex);
              }
            }
          }
        })
        .catch(err => {
          console.warn("Could not enumerate devices:", err);
        });
    }
  }, [stream]); // Re-run this logic whenever the stream object changes.


  const handleFlipCamera = () => {
    if (videoDevices.length > 1) {
      const nextDeviceIndex = (currentDeviceIndex + 1) % videoDevices.length;
      setCurrentDeviceIndex(nextDeviceIndex);
      startCamera(videoDevices[nextDeviceIndex].deviceId);
    }
  };

  const handleTakePhoto = () => {
    if (videoRef.current && canvasRef.current && stream) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      context?.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
      
      const mimeType = 'image/jpeg';
      const base64 = canvas.toDataURL(mimeType).split(',')[1];
      
      canvas.toBlob(blob => {
        if (blob) {
          const file = new File([blob], "capture.jpg", { type: mimeType });
          onCapture(file, base64, mimeType);
          onClose();
        }
      }, mimeType);
    }
  };

  if (error) {
    return (
        <div className="p-4 text-center text-red-400">
            <p className="font-semibold">Camera Error</p>
            <p className="text-sm mt-1">{error}</p>
            <Button onClick={onClose} className="mt-4">{t('close')}</Button>
        </div>
    );
  }

  return (
    <div className="relative">
        <video ref={videoRef} autoPlay playsInline muted className="w-full rounded-md bg-black h-64 object-cover"></video>
        <canvas ref={canvasRef} className="hidden"></canvas>
        <div className="flex items-center gap-4 w-full mt-4">
            <Button onClick={handleTakePhoto} className="flex-grow" disabled={!stream}>Take Photo</Button>
            {videoDevices.length > 1 && (
                <Button onClick={handleFlipCamera} variant="secondary" className="!px-4" aria-label="Flip camera">
                    <CameraFlipIcon className="h-6 w-6" />
                </Button>
            )}
        </div>
    </div>
  );
};

interface ImageFile {
  id: string;
  file: File;
  base64: string;
  mimeType: string;
  preview: string;
}

const PriceDisplay: React.FC<{ location: string }> = ({ location }) => {
    const { t } = useLocale();
    const rates = MARKET_RATES[location];
    const buyingRateFactor = 0.95; // Our buying price is 95% of market rate

    const gold24k = rates.gold * buyingRateFactor;
    const gold22k = rates.gold * (22/24) * buyingRateFactor;
    const gold18k = rates.gold * (18/24) * buyingRateFactor;
    const gold14k = rates.gold * (14/24) * buyingRateFactor;
    
    const silver995Rate = rates.silver * 0.995 * buyingRateFactor;
    const silver925Rate = rates.silver * 0.925 * buyingRateFactor;

    const PriceItem: React.FC<{ label: string; price: number; metal: 'gold' | 'silver' }> = ({ label, price, metal }) => (
        <div className={`text-center p-2 rounded-lg ${metal === 'gold' ? 'bg-brand-gold/10' : 'bg-brand-silver/10'}`}>
            <p className={`text-xs font-semibold ${metal === 'gold' ? 'text-brand-gold' : 'text-brand-silver'}`}>{label}</p>
            <p className="text-md font-bold text-white">₹{price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        </div>
    );

    return (
        <div className="mb-8 p-4 bg-brand-dark rounded-lg border border-brand-gold-dark text-center">
            <div className="sm:flex justify-between items-center mb-3">
                <div/>
                <h3 className="font-semibold text-brand-gold-light mb-2 sm:mb-0">{t('liveBuyingPrice', { location })}</h3>
                <span className="text-xs text-gray-400">
                    {t('lastUpdated')}: {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}
                </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                <PriceItem label={t('gold24k')} price={gold24k} metal="gold" />
                <PriceItem label={t('gold22k')} price={gold22k} metal="gold" />
                <PriceItem label={t('gold18k')} price={gold18k} metal="gold" />
                <PriceItem label={t('gold14k')} price={gold14k} metal="gold" />
                <PriceItem label={t('silver995')} price={silver995Rate} metal="silver" />
                <PriceItem label={t('silver925')} price={silver925Rate} metal="silver" />
            </div>
             <p className="text-xs text-gray-500 mt-3">{t('priceDisclaimer')}</p>
        </div>
    );
};

interface SellerFlowProps {
    navigate: (view: View) => void;
}

const SellerFlow: React.FC<SellerFlowProps> = ({ navigate }) => {
  const [step, setStep] = useState(1);
  const [itemDetails, setItemDetails] = useState<ItemDetails>({
    metalType: MetalType.GOLD,
    purity: 22,
    weight: 10,
    stones: 0,
    location: DEFAULT_LOCATION,
  });
  const [images, setImages] = useState<ImageFile[]>([]);
  const [aiResult, setAiResult] = useState<AIAnalysisResult | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [aiError, setAiError] = useState('');

  const [sellerDetails, setSellerDetails] = useState<SellerDetails>({ name: '', mobile: '' });
  const [otp, setOtp] = useState('');
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [hasAgreedToTerms, setHasAgreedToTerms] = useState(false);

  const [estimation, setEstimation] = useState<Estimation | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const [isCameraOpen, setIsCameraOpen] = useState(false);

  const { t } = useLocale();

  const steps = [t('stepItemDetails'), t('stepAiValidation'), t('stepYourDetails'), t('stepEstimation'), t('stepSubmit')];

  const handleItemDetailChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setItemDetails(prev => ({ ...prev, [name]: name === 'metalType' || name === 'location' ? value : parseFloat(value) || 0 }));
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setAiResult(null);
      setAiError('');
      const files = Array.from(e.target.files);
      const newImageFiles: ImageFile[] = [];
      for (const file of files) {
          try {
              const base64 = await fileToBase64(file);
              newImageFiles.push({
                  id: `${file.name}-${Date.now()}`,
                  file,
                  base64,
                  mimeType: file.type,
                  preview: URL.createObjectURL(file),
              });
          } catch (error) {
              console.error("Error converting file to base64:", error);
              setAiError("Could not process one or more image files.");
          }
      }
      setImages(prev => [...prev, ...newImageFiles]);
      // Reset file input to allow re-uploading the same file
      e.target.value = '';
    }
  };
  
  const handleImageCapture = (file: File, base64: string, mimeType: string) => {
    setAiResult(null);
    setAiError('');
    setImages(prev => [...prev, {
      id: `${file.name}-${Date.now()}`,
      file,
      base64,
      mimeType,
      preview: URL.createObjectURL(file),
    }]);
    setIsCameraOpen(false); // Close modal on capture
  };

  const removeImage = (id: string) => {
    setImages(prev => prev.filter(image => image.id !== id));
    setAiResult(null);
    setAiError('');
  };

  const runAiAnalysis = useCallback(async () => {
    if (images.length === 0) {
      setAiError('Please upload at least one image first.');
      return;
    }
    setIsLoadingAi(true);
    setAiError('');
    try {
      const imagePayload = images.map(img => ({ imageBase64: img.base64, mimeType: img.mimeType }));
      const result = await analyzeJewelryImage(imagePayload);
      setAiResult(result);
    } catch (error) {
      console.error(error);
      setAiError(error instanceof Error ? error.message : 'An unknown error occurred during AI analysis.');
      setAiResult(null);
    } finally {
      setIsLoadingAi(false);
    }
  }, [images]);
  
  const handleVerifyOtp = () => {
    setOtpError('');
    setIsVerifyingOtp(true);
    // Mock OTP verification
    setTimeout(() => {
      if (otp === '1234') {
        setIsOtpVerified(true);
      } else {
        setOtpError('Invalid OTP. Please try again.');
      }
      setIsVerifyingOtp(false);
    }, 1000);
  };
  
  const calculateEstimation = useCallback(() => {
    const rates = MARKET_RATES[itemDetails.location];
    const marketRate = itemDetails.metalType === MetalType.GOLD ? rates.gold : rates.silver;
    const netRate = marketRate * 0.95; // 5% deduction
    const effectiveWeight = itemDetails.weight - (itemDetails.stones * 0.001); // 1mg stone = 0.001g
    const purityFactor = itemDetails.metalType === MetalType.GOLD ? (itemDetails.purity / 24) : 1; // Silver purity is usually high, not measured in Karat, assuming 100% for calculation simplicity
    
    const baseEstimate = netRate * purityFactor * effectiveWeight;
    const minEstimate = baseEstimate * 0.90;
    const maxEstimate = baseEstimate * 0.95;

    setEstimation({
        min: Math.round(minEstimate),
        max: Math.round(maxEstimate),
        timestamp: new Date().toLocaleString(),
    });
    setStep(4);
  }, [itemDetails]);

  useEffect(() => {
    if (isOtpVerified) {
      calculateEstimation();
    }
  }, [isOtpVerified, calculateEstimation]);

  const resetFlow = () => {
    setStep(1);
    setItemDetails({ metalType: MetalType.GOLD, purity: 22, weight: 10, stones: 0, location: DEFAULT_LOCATION });
    setImages([]);
    setAiResult(null);
    setIsLoadingAi(false);
    setAiError('');
    setSellerDetails({ name: '', mobile: '' });
    setOtp('');
    setIsOtpVerified(false);
    setOtpError('');
    setIsVerifyingOtp(false);
    setEstimation(null);
    setIsSubmitted(false);
    setHasAgreedToTerms(false);
  }

  if (isSubmitted) {
    return (
        <div className="max-w-2xl mx-auto text-center py-20 flex flex-col items-center">
            <CheckCircleIcon className="h-24 w-24 text-green-400" />
            <h2 className="mt-4 text-3xl font-extrabold text-brand-gold-light">{t('submissionReceived')}</h2>
            <p className="mt-2 text-lg text-brand-silver">{t('thankYou', { name: sellerDetails.name, mobile: sellerDetails.mobile })}</p>
            <Button onClick={resetFlow} className="mt-8">{t('submitAnotherItem')}</Button>
        </div>
    );
  }

  const renderAiResult = () => {
    if (isLoadingAi) return <div className="flex items-center gap-2 text-brand-silver"><Spinner size="sm" /><span>{t('analyzing')}</span></div>;
    if (aiError) return <div className="flex items-center gap-2 text-red-400"><XCircleIcon className="h-5 w-5" /><span>{aiError}</span></div>;
    if (aiResult) {
      const isMatch = aiResult.material.toLowerCase() === itemDetails.metalType.toLowerCase();
      const color = isMatch ? 'text-green-400' : aiResult.material === AiMaterial.FAKE ? 'text-red-400' : 'text-yellow-400';
      return <div className={`flex items-center gap-2 ${color}`}><CheckCircleIcon className="h-5 w-5" /><span>{t('aiResult', { material: aiResult.material, confidence: aiResult.confidence.toFixed(1) })}</span></div>
    }
    return null;
  }
  
  return (
    <div className="max-w-4xl mx-auto">
      <Modal isOpen={isCameraOpen} onClose={() => setIsCameraOpen(false)} title={t('useCamera')}>
        <CameraCapture onCapture={handleImageCapture} onClose={() => setIsCameraOpen(false)} />
      </Modal>

      <div className="p-8 bg-brand-purple rounded-xl shadow-2xl border border-gray-700">
        
        <PriceDisplay location={itemDetails.location} />

        <div className="mb-12">
            <StepIndicator currentStep={step} steps={steps} />
        </div>

        {step === 1 && (
            <div>
                <h2 className="text-2xl font-bold text-brand-gold-light mb-6">{t('tellUsAboutItem')}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Select label={t('yourLocation')} name="location" value={itemDetails.location} onChange={handleItemDetailChange} icon={<LocationIcon className="h-5 w-5 text-gray-400" />}>
                        {TAMIL_NADU_CITIES.map(city => <option key={city} value={city}>{city}</option>)}
                    </Select>
                    <Select label={t('metalType')} name="metalType" value={itemDetails.metalType} onChange={handleItemDetailChange} icon={<GemIcon className="h-5 w-5 text-gray-400" />}>
                        <option value={MetalType.GOLD}>{t('gold')}</option>
                        <option value={MetalType.SILVER}>{t('silver')}</option>
                    </Select>
                    {itemDetails.metalType === MetalType.GOLD && (
                         <Select label={t('purityKarat')} name="purity" value={itemDetails.purity} onChange={handleItemDetailChange} icon={<KaratIcon className="h-5 w-5 text-gray-400" />}>
                            <option value={24}>{t('purity24k')}</option>
                            <option value={22}>{t('purity22k')}</option>
                            <option value={18}>{t('purity18k')}</option>
                            <option value={14}>{t('purity14k')}</option>
                        </Select>
                    )}
                    <Input label={t('weightGrams')} name="weight" type="number" value={itemDetails.weight} onChange={handleItemDetailChange} placeholder={t('egWeight')} icon={<WeightIcon className="h-5 w-5 text-gray-400" />} />
                    <Input label={t('numStones')} name="stones" type="number" value={itemDetails.stones} onChange={handleItemDetailChange} placeholder={t('egStones')} className={itemDetails.metalType === MetalType.SILVER ? 'md:col-span-2' : ''} icon={<GemIcon className="h-5 w-5 text-gray-400" />} />
                </div>
                <div className="mt-8 flex justify-end">
                    <Button onClick={() => setStep(2)}>{t('nextUploadImage')}</Button>
                </div>
            </div>
        )}

        {step === 2 && (
            <div>
                <h2 className="text-2xl font-bold text-brand-gold-light mb-6">{t('uploadForAi')}</h2>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                    <div>
                        <label className="block text-sm font-medium text-brand-silver mb-2">{t('jewelryImages')}</label>
                        <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-600 border-dashed rounded-md">
                            <div className="space-y-1 text-center">
                                <UploadCloudIcon className="mx-auto h-12 w-12 text-gray-500" />
                                <div className="flex text-sm text-gray-500">
                                <label htmlFor="file-upload" className="relative cursor-pointer bg-brand-dark rounded-md font-medium text-brand-gold-light hover:text-brand-gold focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-brand-gold p-1">
                                    <span>{t('uploadFiles')}</span>
                                    <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={handleImageChange} multiple />
                                </label>
                                <p className="pl-1">{t('dragAndDrop')}</p>
                                </div>
                                <p className="text-xs text-gray-500">{t('fileTypes')}</p>
                            </div>
                        </div>
                        <Button variant="secondary" onClick={() => setIsCameraOpen(true)} className="w-full text-sm mt-2">
                            <CameraIcon className="h-5 w-5 mr-2" />
                            {t('useCamera')}
                        </Button>
                    </div>
                    <div className="space-y-4">
                        {images.length > 0 ? (
                            <div>
                                <h3 className="text-sm font-medium text-brand-silver-light mb-2">{t('imagePreviews', { count: images.length })}</h3>
                                <div className="grid grid-cols-3 gap-2 p-2 bg-brand-dark rounded-md border border-gray-700">
                                    {images.map(image => (
                                        <div key={image.id} className="relative group aspect-square">
                                            <img src={image.preview} alt="Preview" className="w-full h-full object-cover rounded-md" />
                                            <button 
                                                onClick={() => removeImage(image.id)}
                                                className="absolute top-1 right-1 bg-black bg-opacity-60 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-white"
                                                aria-label="Remove image"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                                </svg>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                                <Button onClick={runAiAnalysis} disabled={isLoadingAi} className="w-full mt-4">
                                  {isLoadingAi ? <Spinner size="sm" /> : t('runAiAnalysis')}
                                </Button>
                            </div>
                        ) : (
                            <div className="text-center h-full flex items-center justify-center p-8 border-2 border-dashed border-gray-600 rounded-md">
                                <p className="text-brand-silver-dark">{t('previewsAppearHere')}</p>
                            </div>
                        )}
                        <div className="h-6">{renderAiResult()}</div>
                    </div>
                 </div>
                <div className="mt-8 flex justify-between">
                    <Button variant="secondary" onClick={() => setStep(1)}>{t('back')}</Button>
                    <Button onClick={() => setStep(3)} disabled={!aiResult || aiResult.material === AiMaterial.FAKE}>{t('nextAddDetails')}</Button>
                </div>
            </div>
        )}
        
        {step === 3 && (
            <div>
                <h2 className="text-2xl font-bold text-brand-gold-light mb-6">{t('yourDetailsTitle')}</h2>
                <div className="max-w-lg mx-auto">
                    <p className="text-sm text-center text-brand-silver-dark mb-6">{t('otpPrompt')}</p>
                    <div className="space-y-4">
                        <Input label={t('fullName')} type="text" value={sellerDetails.name} onChange={e => setSellerDetails(p => ({...p, name: e.target.value}))} icon={<UserIcon className="h-5 w-5 text-gray-400" />} />
                        <Input label={t('mobileNumber')} type="tel" value={sellerDetails.mobile} onChange={e => setSellerDetails(p => ({...p, mobile: e.target.value}))} icon={<PhoneIcon className="h-5 w-5 text-gray-400" />} />
                        <Input label={t('emailOptional')} type="email" icon={<EmailIcon className="h-5 w-5 text-gray-400" />} />
                        
                        <div className="border-t border-gray-700 pt-4 mt-4">
                            <p className="text-sm text-center text-brand-silver-light mb-2" dangerouslySetInnerHTML={{ __html: t('otpDemo', { otp: `<strong class="text-brand-gold">'1234'</strong>` }) }} />
                            <Input label={t('enterOtp')} type="text" value={otp} onChange={e => setOtp(e.target.value)} maxLength={4} />
                            {otpError && <p className="text-red-400 text-xs mt-1">{otpError}</p>}
                        </div>

                         <div className="pt-4">
                            <div className="flex items-start">
                                <div className="flex items-center h-5">
                                    <input
                                        id="terms-agreement"
                                        name="terms-agreement"
                                        type="checkbox"
                                        checked={hasAgreedToTerms}
                                        onChange={(e) => setHasAgreedToTerms(e.target.checked)}
                                        className="focus:ring-brand-gold h-4 w-4 text-brand-gold bg-brand-dark border-gray-600 rounded"
                                    />
                                </div>
                                <div className="ml-3 text-sm">
                                    <label htmlFor="terms-agreement" className="font-medium text-brand-silver">
                                        I agree to the{' '}
                                        <button onClick={() => navigate('terms')} className="font-semibold text-brand-gold-light hover:underline">
                                            Terms of Use
                                        </button>
                                        {' '}and{' '}
                                        <button onClick={() => navigate('privacy')} className="font-semibold text-brand-gold-light hover:underline">
                                            Privacy Policy
                                        </button>.
                                    </label>
                                </div>
                            </div>
                        </div>

                    </div>
                     <div className="mt-8 flex justify-between">
                        <Button variant="secondary" onClick={() => setStep(2)}>{t('back')}</Button>
                        <Button onClick={handleVerifyOtp} disabled={isVerifyingOtp || !sellerDetails.name || !sellerDetails.mobile || otp.length !== 4 || !hasAgreedToTerms}>
                            {isVerifyingOtp ? <Spinner size="sm" /> : t('verifyAndGetEstimate')}
                        </Button>
                    </div>
                </div>
            </div>
        )}

        {step === 4 && estimation && (
            <div>
                 <h2 className="text-2xl font-bold text-brand-gold-light mb-6">{t('yourEstimatedValue')}</h2>
                 <div className="text-center bg-brand-dark p-8 rounded-lg border-2 border-dashed border-brand-gold">
                    <p className="text-lg text-brand-silver" dangerouslySetInnerHTML={{ __html: t('basedOnDetails', { location: `<strong class="text-white">${itemDetails.location}</strong>` }) }} />
                    <p className="text-4xl md:text-5xl font-extrabold text-white my-4">
                        ₹{estimation.min.toLocaleString('en-IN')} – ₹{estimation.max.toLocaleString('en-IN')}
                    </p>
                    <p className="text-sm text-gray-500">{t('asOf', { timestamp: estimation.timestamp })}</p>
                 </div>
                 <div className="mt-8 flex flex-col items-center">
                    <p className="text-brand-silver-light mb-4 text-center">{t('submitPrompt')}</p>
                    <Button onClick={() => { setIsSubmitted(true); setStep(5); }}>{t('submitMyItem')}</Button>
                 </div>
            </div>
        )}

      </div>
    </div>
  );
};

export default SellerFlow;