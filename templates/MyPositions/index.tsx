"use client";

import Layout from "@/components/Layout";
import AllPositions from "./AllPositions";
import BestToBuy from "./BestToBuy";
import Summary from "./Summary";

const MyPositionsPage = () => {
    return (
        <Layout title="My Positions">
            <div className="space-y-2">
                <div className="flex lg:block">
                    <AllPositions />
                    <div>
                        <BestToBuy />
                        <Summary />
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default MyPositionsPage;
