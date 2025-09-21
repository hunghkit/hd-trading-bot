import Card from "@/components/Card";
import CurrencyFormat from "@/components/CurrencyFormat";
import Icon from "@/components/Icon";
import Image from "@/components/Image";
import Modal from "@/components/Modal";
import Percent from "@/components/Percent";
import SetAlert from "@/components/SetAlert";
import Link from "next/link";
import { useState } from "react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";

import { chartBestToBuy } from "@/mocks/charts";

type BestToBuyProps = {};

const BestToBuy = ({}: BestToBuyProps) => {
    const [visibleModal, setVisibleModal] = useState(false);

    return (
        <>
            <Card
                className="card-sidebar mb-2"
                title="Best to LONG"
                rightContent={
                    <button className="group w-9 h-9 border-2 border-theme-stroke rounded-xl text-0 transition-colors hover:bg-theme-stroke">
                        <Icon
                            className="!w-5 !h-5 fill-theme-secondary transition-colors group-hover:fill-theme-primary"
                            name="refresh"
                        />
                    </button>
                }
            >
                <div className="pt-6">
                    <CurrencyFormat
                        className="mb-3 text-h3"
                        value={3326.18}
                        currency="$"
                    />
                    <div className="flex items-center">
                        <div className="mr-2">
                            <Image
                                className="w-6"
                                src="/images/crypto-icon-gray-2.png"
                                width={24}
                                height={24}
                                alt=""
                            />
                        </div>
                        <div className="text-base-1s">
                            Ethereum{" "}
                            <span className="text-theme-tertiary">ETH</span>
                        </div>
                        <Percent className="ml-2 text-base-2" value={12.32} />
                    </div>
                    <div className="h-38 my-2 -mx-6 md:-mx-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart
                                width={730}
                                height={250}
                                data={chartBestToBuy}
                                margin={{
                                    top: 0,
                                    right: 0,
                                    left: 0,
                                    bottom: 0,
                                }}
                            >
                                <defs>
                                    <linearGradient
                                        id="color"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop
                                            offset="5%"
                                            stopColor="#32AE60"
                                            stopOpacity={0.15}
                                        />
                                        <stop
                                            offset="95%"
                                            stopColor="#32AE60"
                                            stopOpacity={0}
                                        />
                                    </linearGradient>
                                </defs>
                                <Area
                                    type="linear"
                                    dataKey="price"
                                    stroke="#32AE60"
                                    strokeWidth={2}
                                    fillOpacity={1}
                                    fill="url(#color)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="flex items-center mb-8 text-caption-1 text-theme-secondary md:mb-6">
                        <div className="mr-3">
                            <Image
                                className="w-6"
                                src="/images/logo-1.svg"
                                width={24}
                                height={24}
                                alt=""
                            />
                        </div>
                        Method: LSTM, Accuracy: 87%
                    </div>
                    <div className="flex space-x-2">
                        <Link
                            className="btn-secondary flex-1 px-2"
                            href="/trade"
                        >
                            LONG Now
                        </Link>
                        <button
                            className="btn-gray flex-1 px-2"
                            onClick={() => setVisibleModal(true)}
                        >
                            Set Config
                        </button>
                    </div>
                </div>
            </Card>
            <Modal
                classWrap="max-w-[28.5rem] rounded-3xl"
                showButtonClose
                visible={visibleModal}
                onClose={() => setVisibleModal(false)}
            >
                <>
                    <SetAlert />
                </>
            </Modal>
        </>
    );
};

export default BestToBuy;
