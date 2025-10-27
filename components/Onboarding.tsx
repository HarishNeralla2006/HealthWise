import React, { useState, useCallback } from 'react';
import { PrescriptionData } from '../types';
import { parsePrescriptionText } from '../services/aiService';
import { Spinner } from './common/Spinner';
import { MOCK_DRUG_DATABASE } from '../services/mockData';
import { UploadCloudIcon } from './icons/UploadCloudIcon';
import { PillIcon } from './icons/PillIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { UserIcon } from './icons/UserIcon';

// This Tesseract type declaration is needed because we are loading it from a script tag.
declare global {
    interface Window {
        Tesseract: any;
    }
}

interface OnboardingProps {
    onOnboardingComplete: (data: PrescriptionData, patientName: string) => void;
    isUpdateMode?: boolean;
    onCancel?: () => void;
    currentPatientName?: string;
}

/**
 * Preprocesses an image by converting it to grayscale.
 * This improves OCR accuracy by removing color noise and providing a better
 * input for Tesseract.js's internal binarization algorithms.
 * @param file The image file to process.
 * @returns A promise that resolves with the preprocessed HTMLCanvasElement.
 */
const preprocessImage = (file: File): Promise<HTMLCanvasElement> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    return reject(new Error('Could not get canvas context'));
                }

                canvas.width = img.width;
                canvas.height = img.height;
                ctx.drawImage(img, 0, 0);

                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const data = imageData.data;

                // Convert to grayscale
                for (let i = 0; i < data.length; i += 4) {
                    const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
                    data[i] = avg;     // red
                    data[i + 1] = avg; // green
                    data[i + 2] = avg; // blue
                }

                ctx.putImageData(imageData, 0, 0);
                resolve(canvas);
            };
            img.onerror = reject;
            img.src = event.target?.result as string;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
};


export const Onboarding: React.FC<OnboardingProps> = ({ onOnboardingComplete, isUpdateMode = false, onCancel, currentPatientName }) => {
    const [image, setImage] = useState<File | null>(null);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [extractedData, setExtractedData] = useState<PrescriptionData | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [status, setStatus] = useState('Ready to upload');
    const [error, setError] = useState<string | null>(null);
    const [step, setStep] = useState<'upload' | 'confirm' | 'details'>('upload');
    const [patientName, setPatientName] = useState('');

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            const file = event.target.files[0];
            setImage(file);
            setImageUrl(URL.createObjectURL(file));
            setExtractedData(null);
            setError(null);
            setStep('upload');
        }
    };

    const processImage = useCallback(async () => {
        if (!image) return;

        setIsLoading(true);
        setError(null);
        setExtractedData(null);

        try {
            // 1. Preprocess the image for better OCR results
            setStatus('Preprocessing image for clarity...');
            setProgress(0);
            const preprocessedCanvas = await preprocessImage(image);

            // 2. OCR with Tesseract.js using the preprocessed image
            const { Tesseract } = window;
            const worker = await Tesseract.createWorker('eng', 1, {
                logger: (m: { status: string, progress: number }) => {
                     // Provide granular status updates based on the Tesseract.js lifecycle
                    switch (m.status) {
                        case 'loading language model':
                            setStatus('Loading language model...');
                            break;
                        case 'initializing tesseract':
                            setStatus('Initializing AI engine...');
                            break;
                        case 'recognizing text':
                            setStatus('Recognizing text...');
                            setProgress(Math.round(m.progress * 100));
                            break;
                    }
                },
            });
            const { data: { text } } = await worker.recognize(preprocessedCanvas);
            await worker.terminate();

            if (!text || text.trim().length === 0) {
                throw new Error("Could not read any text from the image.");
            }

            // 3. Intelligent Entity Recognition with AI
            setStatus('Extracting medication details...');
            setProgress(0); // Reset progress for the next step
            const parsedData = await parsePrescriptionText(text);
            
            if (parsedData.diseaseProfile === 'Error parsing data' || parsedData.diseaseProfile === 'Unreadable' || parsedData.medications.length === 0) {
                 const reason = parsedData.reasoning || "The AI could not understand the prescription text. Please try a clearer image.";
                 throw new Error(reason);
            }

            // 4. Data Validation
            setStatus('Validating medications...');
            const validatedMedications = parsedData.medications.map(med => {
                const found = MOCK_DRUG_DATABASE.find(dbDrug => dbDrug.toLowerCase() === med.name.toLowerCase());
                return { ...med, name: found || med.name }; // Use validated name if found
            });
            
            setExtractedData({ ...parsedData, medications: validatedMedications });
            setStep('confirm');

        } catch (err) {
            console.error(err);
            const errorMessage = err instanceof Error ? err.message : 'An error occurred during processing. Please try again with a clearer image.';
            setError(errorMessage);
        } finally {
            setIsLoading(false);
            setStatus('Ready');
        }
    }, [image]);

    const handleConfirmAndProceed = () => {
        if (isUpdateMode) {
            if (extractedData && currentPatientName) {
                onOnboardingComplete(extractedData, currentPatientName);
            }
        } else {
            setStep('details');
        }
    };

    const handleFinishSetup = () => {
        if (extractedData && patientName.trim()) {
            onOnboardingComplete(extractedData, patientName.trim());
        }
    };

    const renderConfirmation = () => {
        if (!extractedData || step !== 'confirm') return null;

        return (
            <div className="mt-6 w-full max-w-lg bg-white p-6 rounded-3xl shadow-lg border border-rose-100/80 animate-fade-in">
                <h3 className="text-xl font-semibold text-rose-900 mb-4">Please confirm your schedule</h3>
                
                {/* AI Insight Card */}
                <div className="bg-gradient-to-r from-rose-50 to-pink-50 border-l-4 border-rose-300 p-4 rounded-r-lg mb-6">
                    <div className="flex items-start space-x-4">
                        <SparklesIcon className="h-8 w-8 text-rose-500 flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="font-bold text-rose-800">AI Health Profile Insight</p>
                            <p className="text-sm text-rose-700/90">
                                Based on your medications, we've inferred your health profile as: <strong className="font-semibold">{extractedData.diseaseProfile}</strong>.
                            </p>
                            {extractedData.reasoning && (
                                <p className="text-xs text-rose-600/80 mt-1 italic">
                                    "{extractedData.reasoning}"
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    {extractedData.medications.map((med, index) => (
                        <div key={index} className="p-4 border border-rose-100 rounded-2xl bg-rose-50/50 flex items-start space-x-4">
                            <div className="bg-rose-100 p-2 rounded-full">
                                <PillIcon className="text-rose-500 h-6 w-6" />
                            </div>
                            <div>
                                <p className="font-bold text-rose-800">{med.name}</p>
                                <p className="text-sm text-rose-700/80">Dosage: {med.dosage}</p>
                                <p className="text-sm text-rose-700/80">Frequency: {med.frequency}</p>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="flex flex-col sm:flex-row-reverse gap-3 mt-8">
                    <button
                        onClick={handleConfirmAndProceed}
                        className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white font-bold py-3 px-4 rounded-xl transition-all duration-300 ease-in-out transform hover:scale-[1.02] hover:shadow-lg hover:shadow-green-500/30"
                    >
                        {isUpdateMode ? 'Confirm & Update Schedule' : 'Looks Good, Let\'s Start!'}
                    </button>
                     {isUpdateMode && onCancel && (
                        <button
                            onClick={onCancel}
                            className="w-full sm:w-auto px-6 py-3 bg-rose-100/50 text-rose-700 font-bold rounded-xl hover:bg-rose-100 transition"
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </div>
        );
    };
    
    const renderPatientDetailsForm = () => {
        if (step !== 'details') return null;

        return (
             <div className="w-full max-w-lg bg-white p-8 rounded-3xl shadow-lg border border-rose-100/80 animate-fade-in text-left">
                <div className="flex items-center space-x-4 mb-6">
                    <div className="bg-rose-100 p-3 rounded-full">
                        <UserIcon className="h-8 w-8 text-rose-500" />
                    </div>
                    <div>
                        <h3 className="text-2xl font-bold text-rose-900">Just one more step...</h3>
                        <p className="text-rose-700/80">Let's create your profile.</p>
                    </div>
                </div>
                
                <div className="space-y-4">
                    <div>
                        <label htmlFor="patient-name" className="block text-sm font-medium text-rose-800/80 mb-1.5">Full Name</label>
                         <input
                            id="name"
                            type="text"
                            value={patientName}
                            onChange={(e) => setPatientName(e.target.value)}
                            className="w-full px-4 py-3 bg-rose-50/70 border border-rose-200/80 rounded-xl shadow-inner text-rose-900 placeholder:text-rose-400/80 focus:outline-none focus:ring-2 focus:ring-rose-400/50 focus:border-rose-400 transition"
                            placeholder="e.g., Jane Doe"
                            autoComplete="name"
                        />
                    </div>
                </div>
                <button
                    onClick={handleFinishSetup}
                    disabled={!patientName.trim()}
                    className="mt-8 w-full bg-gradient-to-r from-rose-500 to-red-500 hover:from-rose-600 hover:to-red-600 text-white font-bold py-3 px-4 rounded-xl transition-all duration-300 ease-in-out transform hover:scale-[1.02] hover:shadow-lg hover:shadow-rose-500/30 focus:outline-none focus:ring-4 focus:ring-rose-500/50 disabled:bg-rose-300 disabled:from-rose-300 disabled:transform-none disabled:shadow-none disabled:cursor-not-allowed"
                >
                    Create My Profile
                </button>
            </div>
        )
    };

    return (
        <div className="flex flex-col items-center p-4 md:p-8 text-center">
            {step === 'upload' && (
                <>
                    <h2 className="text-4xl font-bold text-rose-900 mb-2">{isUpdateMode ? 'Update Your Prescription' : 'Welcome to HealthWise'}</h2>
                    <p className="text-rose-700/80 mb-8 max-w-md">{isUpdateMode ? 'Upload a photo of your new prescription to update your schedule.' : 'Let\'s get started. Simply upload a photo of your prescription, and we\'ll set up your schedule automatically.'}</p>
                    
                     {isUpdateMode && onCancel && (
                        <div className="w-full max-w-lg mb-4">
                            <button
                                onClick={onCancel}
                                className="px-6 py-2 bg-rose-100/50 text-rose-700 font-bold rounded-xl hover:bg-rose-100 transition"
                            >
                                Cancel Update
                            </button>
                        </div>
                    )}

                    <div className="w-full max-w-lg">
                        <label htmlFor="file-upload" className="cursor-pointer group block border-2 border-dashed border-rose-200/80 rounded-3xl p-8 hover:border-rose-400 transition-colors duration-300 bg-white hover:bg-rose-50/50">
                            <div className="flex flex-col items-center">
                                <UploadCloudIcon className="h-12 w-12 text-rose-300 group-hover:text-rose-400 transition-colors duration-300" />
                                <p className="mt-4 text-sm text-rose-700/80">
                                    <span className="font-semibold text-rose-600">Click to upload</span> or drag and drop
                                </p>
                                <p className="text-xs text-rose-500/80 mt-1">PNG, JPG up to 10MB</p>
                                <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept="image/*" />
                            </div>
                        </label>

                        {imageUrl && (
                            <div className="mt-6">
                                <img src={imageUrl} alt="Prescription preview" className="max-h-60 mx-auto rounded-lg shadow-md" />
                            </div>
                        )}
                        
                        {image && !isLoading && (
                            <button
                                onClick={processImage}
                                className="mt-8 w-full bg-gradient-to-r from-rose-500 to-red-500 hover:from-rose-600 hover:to-red-600 text-white font-bold py-3 px-4 rounded-xl transition-all duration-300 ease-in-out transform hover:scale-[1.02] hover:shadow-lg hover:shadow-rose-500/30"
                            >
                                Process Prescription
                            </button>
                        )}
                    </div>
                </>
            )}

            {isLoading && (
                <div className="mt-6 flex flex-col items-center space-y-4 w-full max-w-lg">
                    <Spinner />
                    <p className="text-rose-600 font-medium capitalize">{status}</p>
                    {progress > 0 && status.startsWith('Recognizing') && <div className="w-full bg-rose-200/50 rounded-full h-2.5">
                        <div className="bg-rose-500 h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                    </div>}
                </div>
            )}
            
            {error && <p className="mt-4 text-red-600 font-semibold bg-red-100 p-3 rounded-xl">{error}</p>}

            {renderConfirmation()}
            {renderPatientDetailsForm()}
        </div>
    );
};