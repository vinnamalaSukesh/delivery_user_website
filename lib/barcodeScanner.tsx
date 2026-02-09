import { useZxing } from 'react-zxing';
import { X, Camera } from 'lucide-react';

interface BarcodeScannerProps {
    onScan: (result: string) => void;
    onClose: () => void;
}

export const BarcodeScanner = ({ onScan, onClose }: BarcodeScannerProps) => {
    const { ref } = useZxing({
        onDecodeResult(result) {
            onScan(result.getText());
        },
        constraints: {
            video: { facingMode: 'environment' }
        },
        timeBetweenDecodingAttempts: 300,
    });

    return (
        <div className="fixed inset-0 z-[60] bg-black flex flex-col items-center justify-center">
            <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center bg-gradient-to-b from-black/50 to-transparent z-10">
                <span className="text-white font-medium flex items-center gap-2">
                    <Camera size={20} /> Scan Barcode
                </span>
                <button 
                    onClick={onClose} 
                    className="bg-white/20 p-2 rounded-full text-white backdrop-blur-md hover:bg-white/30 transition-colors"
                >
                    <X size={24} />
                </button>
            </div>

            <div className="relative w-full h-full flex items-center justify-center overflow-hidden bg-gray-900">
                <video 
                    ref={ref} 
                    className="w-full h-full object-cover" 
                    playsInline 
                    muted 
                />
                
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-64 h-64 border-2 border-white/50 rounded-lg relative">
                        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.8)]"></div>
                        <p className="absolute -bottom-8 left-0 right-0 text-center text-white/80 text-sm">
                            Align barcode within frame
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};