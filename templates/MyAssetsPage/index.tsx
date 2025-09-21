"use client";

import Layout from "@/components/Layout";
import AllAssets from "./AllAssets";
import BestToBuy from "./BestToBuy";
import Summary from "./Summary";
import TotalBalance from "./TotalBalance";

const MyAssetsPage = () => {
    return (
        <Layout title="My assets">
            <div className="space-y-2">
                <div className="flex lg:block">
                    <TotalBalance />
                    <BestToBuy />
                </div>
                <div className="flex lg:block">
                    <AllAssets />
                    <Summary />
                </div>
            </div>
        </Layout>
    );
};

export default MyAssetsPage;
