import React from 'react';

const Footer = () => {
    return (
        <footer className="bg-white border-t border-gray-100 py-12 mt-12">
            <div className="container-wide">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
                    {/* Brand Column */}
                    <div className="col-span-1 md:col-span-2">
                        <h3 className="text-xl font-bold text-teal-600 mb-4 tracking-wide">All2Wellness</h3>
                        <p className="text-muted-blue-600 max-w-sm text-sm leading-relaxed">
                            Empowering your journey with scientifically-backed education on bio-optimization protocols.
                            Bridging the gap between clinical research and daily wellness.
                        </p>
                    </div>

                    {/* Quick Links 1 */}
                    <div>
                        <h4 className="font-semibold text-dark-grey mb-4">Research</h4>
                        <ul className="space-y-2 text-sm text-muted-blue-600">
                            <li><a href="#" className="hover:text-teal-600 transition-colors">Protocols</a></li>
                            <li><a href="#" className="hover:text-teal-600 transition-colors">Mechanism of Action</a></li>
                            <li><a href="#" className="hover:text-teal-600 transition-colors">Clinical Data</a></li>
                        </ul>
                    </div>

                    {/* Quick Links 2 */}
                    <div>
                        <h4 className="font-semibold text-dark-grey mb-4">Education</h4>
                        <ul className="space-y-2 text-sm text-muted-blue-600">
                            <li><a href="#" className="hover:text-teal-600 transition-colors">Fragility Guide</a></li>
                            <li><a href="#" className="hover:text-teal-600 transition-colors">Storage & Safety</a></li>
                            <li><a href="#" className="hover:text-teal-600 transition-colors">Terminology</a></li>
                        </ul>
                    </div>
                </div>

                {/* Mandatory Disclaimer */}
                <div className="pt-8 border-t border-gray-100">
                    <p className="text-xs text-gray-400 text-center leading-relaxed max-w-4xl mx-auto">
                        REQUIRED DISCLAIMER: The content provided on this website is for educational and informational purposes only regarding clinical research.
                        These products are not intended to diagnose, treat, cure, or prevent any disease. All information presented here is not a substitute for
                        professional medical advice. Always consult with a qualified healthcare provider before implementing any new protocols.
                    </p>
                    <div className="mt-4 text-center text-xs text-gray-300">
                        © {new Date().getFullYear()} All2Wellness. All rights reserved.
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
