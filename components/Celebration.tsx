import React, { useEffect, useState } from 'react';

interface Props {
    type: 'FIRST_EARN' | 'STREAK' | 'IDENTITY_SHIFT';
    message: string;
    onClose: () => void;
}

const Celebration: React.FC<Props> = ({ type, message, onClose }) => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        setIsVisible(true);
        const timer = setTimeout(() => {
            setIsVisible(false);
            setTimeout(onClose, 500); // Wait for fade out
        }, 4000);
        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div className={`fixed inset-0 z-50 flex items-center justify-center pointer-events-none transition-all duration-500 ${isVisible ? 'bg-zinc-950/80 backdrop-blur-sm opacity-100' : 'opacity-0'}`}>
            <div className={`bg-zinc-100 text-zinc-950 p-12 rounded-[3rem] shadow-2xl border-4 border-zinc-950 transform transition-all duration-700 ${isVisible ? 'scale-100 rotate-0 translate-y-0' : 'scale-50 rotate-12 translate-y-20'}`}>
                <div className="text-center">
                    <span className="text-6xl mb-6 block">
                        {type === 'FIRST_EARN' ? '💰' : type === 'STREAK' ? '🔥' : '🚀'}
                    </span>
                    <h2 className="text-4xl font-black italic uppercase tracking-tighter leading-none mb-4">
                        {type === 'IDENTITY_SHIFT' ? 'LEVEL UP' : 'WIN LOGGED'}
                    </h2>
                    <p className="text-xl font-bold uppercase tracking-tight opacity-70">
                        {message}
                    </p>
                    <div className="mt-8 h-1 bg-zinc-950 rounded-full w-full overflow-hidden">
                        <div className="h-full bg-amber-500 animate-loading-bar"></div>
                    </div>
                </div>
            </div>
            <style>{`
        @keyframes loading-bar {
          from { width: 0% }
          to { width: 100% }
        }
        .animate-loading-bar {
          animation: loading-bar 4s linear forwards;
        }
      `}</style>
        </div>
    );
};

export default Celebration;
