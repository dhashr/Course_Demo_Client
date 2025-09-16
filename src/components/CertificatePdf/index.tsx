import React, { useRef } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import './Certificate.css';

// 1. Define the interface for the component's props
interface CertificateProps {
    name: string;
    courseName: string;
    credits: string;
    dateCompleted: string;
    expiryDate: string;

}

const Certificate: React.FC<CertificateProps> = ({
    name,
    courseName,
    credits,
    dateCompleted,
    expiryDate
}) => {
    // 2. Specify the type for useRef: HTMLDivElement for the div element
    const certificateRef = useRef<HTMLDivElement>(null);

    const handleDownloadPdf = async () => {
        const element = certificateRef.current;
        if (!element) return; // Ensure the element exists

        const canvas = await html2canvas(element, { scale: 2 });
        const imgData = canvas.toDataURL('image/png');

        // 3. jspdf constructor types are inferred, but parameters are typed
        const pdf = new jsPDF('landscape', 'px', [element.offsetWidth, element.offsetHeight]);
        pdf.addImage(imgData, 'PNG', 0, 0, element.offsetWidth, element.offsetHeight);
        pdf.save(`${name.replace(/\s/g, '_')}_Certificate.pdf`);
    };

    return (
        <>
            <div className="container pm-certificate-container" ref={certificateRef}>
                <div className="outer-border"></div>
                <div className="inner-border"></div>

                <div className="pm-certificate-border col-xs-12">
                    <div className="row pm-certificate-header">
                        <div className="pm-certificate-title cursive col-xs-12 text-center">
                            <h2>HCL Training School</h2>
                        </div>
                    </div>

                    <div className="row pm-certificate-body">
                        <div className="pm-certificate-block">
                            <div className="col-xs-12">
                                <div className="row">
                                    <div className="col-xs-2"></div>
                                    <div className="pm-certificate-name underline margin-0 col-xs-8 text-center">
                                        <span className="pm-name-text bold">{name}</span>
                                    </div>
                                    <div className="col-xs-2"></div>
                                </div>
                            </div>

                            <div className="col-xs-12">
                                <div className="row">
                                    <div className="col-xs-2"></div>
                                    <div className="pm-earned col-xs-8 text-center">
                                        <span className="pm-earned-text padding-0 block cursive">has earned</span>
                                        <span className="pm-credits-text block bold sans">{credits}</span>
                                    </div>
                                    <div className="col-xs-2"></div>
                                    <div className="col-xs-12"></div>
                                </div>
                            </div>

                            <div className="col-xs-12">
                                <div className="row">
                                    <div className="col-xs-2"></div>
                                    <div className="pm-course-title col-xs-8 text-center">
                                        <span className="pm-earned-text block cursive">
                                            while completing the training course entitled
                                        </span>
                                    </div>
                                    <div className="col-xs-2"></div>
                                </div>
                            </div>

                            <div className="col-xs-12">
                                <div className="row">
                                    <div className="col-xs-2"></div>
                                    <div className="pm-course-title underline col-xs-8 text-center">
                                        <span className="pm-credits-text block bold sans">{courseName}</span>
                                    </div>
                                    <div className="col-xs-2"></div>
                                </div>
                            </div>
                            <div className='row'>
                                <div className="pm-course-title col-xs-8 text-center">
                                    <span className="pm-credits-text block bold sans fs-14" >Issue Date : {dateCompleted}</span>
                                </div>
                                <div className="pm-course-title col-xs-8 text-center">
                                    <span className="pm-credits-text block bold sans fs-14">Expiry Date: {expiryDate}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div style={{ textAlign: 'center', marginTop: '20px' }}>
                <button onClick={handleDownloadPdf}>Download Certificate PDF</button>
            </div>
        </>
    );
};

export default Certificate;