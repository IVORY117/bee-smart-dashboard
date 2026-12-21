"use client";
import React, { useEffect, useState } from 'react';
import { ref, onValue } from "firebase/database";
import { database as db } from "../../firebase-config/firebase";

import SideMenu from "../components/sidemenu/sidemenu";
import './dashboard.css';
import Meter from "../components/meter/meter";
import Value from "../components/value/value";
import ProdVal from "../components/prodval/meter";
import MapComponent from '../components/map/map';
import System from '../components/system/system';
import Notification from '../components/notification/notification';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [beeCount, setBeeCount] = useState(0);
  const [currentWeight, setCurrentWeight] = useState(0);
  const [batteryVoltage, setBatteryVoltage] = useState(0);
  const [isCharging, setIsCharging] = useState(false);
  const [wifiStrength, setWifiStrength] = useState(0);
  const [humidity, setHumidity] = useState(0);
  const [gasResistance, setGasResistance] = useState(0);
  const [pressure, setPressure] = useState(0);
  const [temperature, setTemperature] = useState(0);
  const [latitude, setLatitude] = useState(0);
  const [longitude, setLongitude] = useState(0);
  const [satellites, setSatellites] = useState(0);
  const [uptime, setUptime] = useState(0);

  const [sensorStatus, setSensorStatus] = useState({
    bme680: 'unknown',
    gps: 'unknown',
    ir1: 'unknown',
    ir2: 'unknown',
    loadcell: 'unknown',
  });

  const [lowBattery, setLowBattery] = useState(false);
  const [motionActive, setMotionActive] = useState(true);

  useEffect(() => {
    try {
      setLoading(true);
      onValue(ref(db, 'smart-beehive/beeActivity/current'), (snapshot) => {
        const data = snapshot.val();
        if (data?.count !== undefined) setBeeCount(data.count);
      }, (error) => {
        console.error("Error fetching bee activity:", error);
        setError("Failed to load bee activity data");
      });

      onValue(ref(db, 'smart-beehive/weight/current/net_weight'), (snapshot) => {
        const value = snapshot.val();
        if (value !== undefined && value !== null) {
          setCurrentWeight(Math.abs(value));
        }
      });

      onValue(ref(db, 'smart-beehive/system/power/current'), (snapshot) => {
        const data = snapshot.val();
        if (data) {
          setBatteryVoltage(data.voltage || 0);
          setIsCharging(data.charging || false);
        }
      });

      onValue(ref(db, 'smart-beehive/alerts/current/battery'), (snapshot) => {
        const data = snapshot.val();
        if (data?.low_battery !== undefined) setLowBattery(data.low_battery);
      });

      onValue(ref(db, 'smart-beehive/alerts/current/motion'), (snapshot) => {
        const data = snapshot.val();
        if (data?.active !== undefined) setMotionActive(data.active);
      });

      onValue(ref(db, 'smart-beehive/system/status'), (snapshot) => {
        const data = snapshot.val();
        if (data) {
          if (data.wifi_strength !== undefined) setWifiStrength(data.wifi_strength);
          if (data.uptime !== undefined) setUptime(data.uptime);
          if (data.sensors) {
            setSensorStatus({
              bme680: data.sensors.bme680 === 'ok' ? 'Running..' : 'Error',
              gps: data.sensors.gps === 'ok' ? 'Running..' : 'Error',
              ir1: data.sensors.ir_sensors_1 === 'ok' ? 'Running..' : 'Error',
              ir2: data.sensors.ir_sensors_2 === 'ok' ? 'Running..' : 'Error',
              loadcell: data.sensors.loadcell === 'ok' ? 'Running..' : 'Error',
            });
          }
        }
      });

      onValue(ref(db, 'smart-beehive/environment/current'), (snapshot) => {
        const data = snapshot.val();
        if (data) {
          setHumidity(data.humidity || 0);
          setGasResistance(data.gas_resistance || 0);
          setPressure(data.pressure || 0);
          setTemperature(data.temperature || 0);
        }
      });

      onValue(ref(db, 'smart-beehive/location/current'), (snapshot) => {
        const data = snapshot.val();
        if (data) {
          setLatitude(data.latitude || 0);
          setLongitude(data.longitude || 0);
          setSatellites(data.satellites || 0);
        }
      });

      setLoading(false);
    } catch (err) {
      console.error("Error initializing dashboard:", err);
      setError("Failed to initialize dashboard");
      setLoading(false);
    }
  }, []);

  if (loading) {
    return (
      <div className='dashboardcss'>
        <div className='loading'>Loading dashboard data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className='dashboardcss'>
        <div className='error'>Error: {error}</div>
      </div>
    );
  }

  return (
    <div className='dashboardcss'>
      <SideMenu uptime={uptime} wifiStrength={wifiStrength} />
      <div className='dashboardinfo'>
        <div className='dashnotification'>
          <h4>NOTIFICACIONES</h4>
          <div className='dashnotificationcontainer'>
        

            {motionActive && (
              <Notification deviceName="Sensor de movimiento" message={motionActive ? "¡Movimiento detectado en la colmena!" : "Sin movimiento"} />
            )}
            {lowBattery && (
              <Notification deviceName="Bateria" message="¡Advertencia de batería baja!" />
            )}
            <Notification deviceName="Bateria" message={isCharging ? "Cargando..." : "No se está cargando"} />

            {sensorStatus.bme680 === 'Error' && (
              <Notification deviceName="BME680" message="Ha dejado de funcionar, revíselo..." />
            )}
            {sensorStatus.gps === 'Error' && (
              <Notification deviceName="GPS" message="Sin señal GPS, requiere revisión" />
            )}
            {sensorStatus.ir1 === 'Error' && (
              <Notification deviceName="IR Sensor 1" message="¡El Sensor Infrarrojo 1 no funciona!" />
            )}
            {sensorStatus.ir2 === 'Error' && (
              <Notification deviceName="IR Sensor 2" message="¡El Sensor Infrarrojo 2 no funciona!!" />
            )}
            {sensorStatus.loadcell === 'Error' && (
              <Notification deviceName="Celda de carga" message="¡Fallo en la celda de carga!" />
            )}
          </div>
        </div>
            <br />
        <div className='environmentalstatus'>
          <h4>ESTADO DEL AMBIENTE</h4>
          <div className='environmentalstatuscontainer'>
            <Meter label="HUMEDAD" value={humidity} min={0} max={100} />
            <Meter label="RESISTENCIA AL GAS" value={gasResistance} min={0} max={120} unit="kΩ" />
            <Meter label="PRESION" value={pressure} min={0} max={2000} unit="hPa" />
            <Value imageSrc="/temp.png" label="TEMP" value={`${temperature.toFixed(1)}°C`} />
          </div>
        </div>
            <br />
        <div className='productionstatus'>
          <h4>ESTADO DE PRODUCCION</h4>
          <div className='productionstatuscontainer'>
            <ProdVal image='/bee.png' label="ACTIVIDAD DE ABEJAS" unit="" value={beeCount} min={0} max={120} />
            <ProdVal image='/hive.png' label="PRODUCCION DE MIEL" unit="kg" value={currentWeight} min={0} max={120} />
            <ProdVal image='/battery.png' label="ESTADO DE BATERIA" unit="V" value={batteryVoltage} min={0} max={5} />
            <Value imageSrc="/tick.png" label="SEÑAL WIFI" value={`${wifiStrength} dBm`} />
          </div>
        </div>
            <br />
        <div className='mapstatus'>
          <div className='bottomcontainer'>
            <div>
              <h4>UBICACION GPS</h4>
              <div className='mapstatuscontainer'>
                <MapComponent latitude={latitude} longitude={longitude} satelliteCount={satellites} />
              </div>
            </div>
            <div>
              <h4>ESTADO DEL SISTEMA</h4>
              <div className='systemstatuscontainer'>
                <System name="BME680" status={sensorStatus.bme680} />
                <System name="GPS" status={sensorStatus.gps} />
                <System name="IR 1" status={sensorStatus.ir1} />
                <System name="IR 2" status={sensorStatus.ir2} />
                <System name="C. CARGA" status={sensorStatus.loadcell} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
