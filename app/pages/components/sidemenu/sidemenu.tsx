'use client';
import React, { useEffect, useState } from 'react';
import './sidemenu.css';
import { useRouter } from 'next/navigation';
import { ref, onValue } from 'firebase/database';
import { database } from '../../../firebase-config/firebase';

interface SideMenuProps {
  uptime?: number | string;
  wifiStrength?: number | string;
}

const SideMenu: React.FC<SideMenuProps> = () => {
  const router = useRouter();
  const [liveUptime, setLiveUptime] = useState<number | string>('');
  const [liveWifi, setLiveWifi] = useState<number | string>('');

  useEffect(() => {
    const statusRef = ref(database, 'smart-beehive/system/status');
    const unsubscribe = onValue(statusRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        if (data.uptime !== undefined) setLiveUptime(data.uptime);
        if (data.wifi_strength !== undefined) setLiveWifi(data.wifi_strength);
      }
    });

    return () => unsubscribe();
  }, []);

  const formatUptime = (value: number | string) => {
    if (value === '' || value === null || value === undefined) return 'Cargando...';
    const seconds = Number(value);
    if (isNaN(seconds)) return 'Cargando...';

    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (days > 0) return `${days} d ${hours} h`;
    if (hours > 0) return `${hours} h ${minutes} min`;
    return `${minutes} min`;
  };

  return (
    <div className='sidemenubuts'>
      <div className='sidemenudate'>
        <center><h4>Fecha de hoy:</h4></center><br />
        <center><h4 className='date'>FECHA: {new Date().toISOString().split('T')[0].replace(/-/g, '/')}</h4></center>
      </div>

      <button onClick={() => router.push('/pages/dashboard')}>PANEL PRINCIPAL</button>
      <button onClick={() => router.push('/pages/dashboard/environment')}>AMBIENTE</button>
      <button onClick={() => router.push('/pages/dashboard/beeactivity')}>ACTIVIDAD DE ABEJAS</button>
      <button onClick={() => router.push('/pages/dashboard/systemstatus')}>ESTADO DEL SISTEMA</button>
      <button onClick={() => router.push('/logout')}>CERRAR SESIÓN</button>

      <div className='sysdetails'>
        <div className='sysdetailsin'>
          <h4>TIEMPO ACTIVO</h4>
          <h5>{formatUptime(liveUptime)}</h5>
        </div><br />
        <div className='sysdetailsin'>
          <h4>SEÑAL WIFI</h4>
          <h5>{liveWifi !== '' ? `${liveWifi} dBm` : 'Cargando...'}</h5>
        </div>
      </div>
    </div>
  );
};

export default SideMenu;