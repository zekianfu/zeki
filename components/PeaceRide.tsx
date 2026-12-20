import driverW from '@/assets/work/driver.webp';
import passengerW from '@/assets/work/passenger.webp';

export function PeaceRide() {
  return (
    <section className="world" id="peace" data-ink="#0b0d12" aria-label="Peace Ride">
      <svg className="map" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g className="st"><path d="M-40 210 620 60 1500 190M-40 520 420 430 900 520 1500 400M-40 800 560 700 1010 780 1500 690M180-40 300 420 210 940M470-40 520 430 400 940M1010-40 940 420 1080 940M1300-40 1230 380 1390 940M620 60 900 520M560 700 420 430" /></g>
        <g className="hi"><path d="M690-40C650 150 800 260 770 430S600 640 660 940M-40 655C260 600 480 640 620 600S1100 560 1500 560" /></g>
        <path className="rt" id="route" pathLength={1} d="M655 930C600 700 800 560 770 430S655 170 700 90 960 90 1120 190 1330 330 1500 300" />
        <g id="car"><rect x="-27" y="-14" width="54" height="28" rx="10" /><rect className="w" x="3" y="-10" width="11" height="20" rx="4" /><rect className="w" x="-19" y="-9" width="7" height="18" rx="3" /></g>
      </svg>
      <h2>Peace<br />Ride</h2>
      <div className="show duo">
        <img className="b" src={driverW.src} alt="The Peace Ride driver app" width={370} height={671} decoding="async" loading="lazy" />
        <img className="f" src={passengerW.src} alt="The Peace Ride passenger app" width={370} height={672} decoding="async" loading="lazy" />
      </div>
      <div className="say"><p className="what">Ride-hailing in Ethiopia.</p><p>I lead the engineering: the passenger app, the driver app, the admin panel and the website. I took over a live service and keep building on it.</p><a className="btn" href="https://peaceride.et">Visit peaceride.et</a></div>
    </section>
  );
}
