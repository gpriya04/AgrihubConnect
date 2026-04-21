import { useLocation } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import DeliveryOverview from './modules/DeliveryOverview';
import DeliveryShipments from './modules/DeliveryShipments';
import DeliveryMap from './modules/DeliveryMap';
import DeliverySettings from './modules/DeliverySettings';

export default function DeliveryDashboard() {
    const { pathname } = useLocation();

    const renderModule = () => {
        switch (pathname) {
            case '/delivery/shipments': return <DeliveryShipments />;
            case '/delivery/map': return <DeliveryMap />;
            case '/delivery/settings': return <DeliverySettings />;
            default: return <DeliveryOverview />;
        }
    };

    return (
        <DashboardLayout>
            {renderModule()}
        </DashboardLayout>
    );
}
