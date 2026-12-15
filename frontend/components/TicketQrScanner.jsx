'use client';

import { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';

const QR_SCAN_INTERVAL_MS = 250;

// Continuously reads the camera and reports each distinct ticket QR once. The
// parent decides what to do with the decoded text; this component only scans.
export default function TicketQrScanner({ onTicketScanned, isPaused = false }) {
  const videoRef = useRef(null);
  const hiddenCanvasRef = useRef(null);
  const onTicketScannedRef = useRef(onTicketScanned);
  const isPausedRef = useRef(isPaused);
  const lastSeenQrValueRef = useRef(null);
  const [cameraStatus, setCameraStatus] = useState('starting');

  useEffect(() => {
    onTicketScannedRef.current = onTicketScanned;
  }, [onTicketScanned]);

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    let isComponentCancelled = false;
    let scanIntervalId = null;
    let mediaStream = null;

    function readTicketQrFromCurrentVideoFrame() {
      const videoElement = videoRef.current;
      const hiddenCanvasElement = hiddenCanvasRef.current;

      if (
        !videoElement ||
        !hiddenCanvasElement ||
        isPausedRef.current ||
        videoElement.readyState !== videoElement.HAVE_ENOUGH_DATA
      ) {
        return;
      }

      const frameWidth = videoElement.videoWidth;
      const frameHeight = videoElement.videoHeight;
      if (!frameWidth || !frameHeight) {
        return;
      }

      hiddenCanvasElement.width = frameWidth;
      hiddenCanvasElement.height = frameHeight;

      const canvasContext = hiddenCanvasElement.getContext('2d', {
        willReadFrequently: true,
      });
      canvasContext.drawImage(videoElement, 0, 0, frameWidth, frameHeight);

      const videoFrameImageData = canvasContext.getImageData(
        0,
        0,
        frameWidth,
        frameHeight
      );
      const decodedQrCode = jsQR(
        videoFrameImageData.data,
        frameWidth,
        frameHeight
      );

      // A removed ticket resets the guard, so the same ticket can be scanned
      // again for a later attendee without restarting the camera.
      if (!decodedQrCode?.data) {
        lastSeenQrValueRef.current = null;
        return;
      }

      if (decodedQrCode.data === lastSeenQrValueRef.current) {
        return;
      }

      lastSeenQrValueRef.current = decodedQrCode.data;
      onTicketScannedRef.current(decodedQrCode.data);
    }

    async function startRearCameraScanner() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraStatus('unsupported');
        return;
      }

      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false,
        });

        if (isComponentCancelled) {
          mediaStream.getTracks().forEach((mediaTrack) => mediaTrack.stop());
          return;
        }

        const videoElement = videoRef.current;
        videoElement.srcObject = mediaStream;
        await videoElement.play();

        setCameraStatus('scanning');
        scanIntervalId = window.setInterval(
          readTicketQrFromCurrentVideoFrame,
          QR_SCAN_INTERVAL_MS
        );
      } catch (cameraAccessError) {
        setCameraStatus('blocked');
      }
    }

    startRearCameraScanner();

    return () => {
      isComponentCancelled = true;
      if (scanIntervalId !== null) {
        window.clearInterval(scanIntervalId);
      }
      mediaStream?.getTracks().forEach((mediaTrack) => mediaTrack.stop());
    };
  }, []);

  return (
    <div className="ticket-scanner">
      <video
        ref={videoRef}
        className="ticket-scanner__video"
        playsInline
        muted
        autoPlay
        aria-label="Ticket QR scanner camera preview"
      />
      <canvas ref={hiddenCanvasRef} hidden aria-hidden="true" />
      {cameraStatus === 'starting' && (
        <p className="ticket-scanner__message">Opening the camera…</p>
      )}
      {cameraStatus === 'blocked' && (
        <p className="ticket-scanner__message">
          Camera access was blocked. Allow the camera, or type the booking reference
          below.
        </p>
      )}
      {cameraStatus === 'unsupported' && (
        <p className="ticket-scanner__message">
          This browser cannot open the camera. Type the booking reference below.
        </p>
      )}
    </div>
  );
}
