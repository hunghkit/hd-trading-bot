import ButtonBack from "@/components/ButtonBack";
import Icon from "@/components/Icon";
import Image from "@/components/Image";

import { allExchanges } from "@/mocks/exchanges";

type SelectExchangeProps = {
    onBack: () => void;
    setSelect: (id?: string) => void;
    selected?: string;
};

const SelectExchange = ({
    onBack,
    setSelect,
    selected,
}: SelectExchangeProps) => {
    return (
        <div className="flex flex-col justify-start">
            <ButtonBack title="Select exchange" onClick={onBack} />
            <div className="space-y-1">
                {allExchanges.map(exchange => (
                    <div
                        className={`flex items-center h-16 pl-3 pr-6 rounded-2xl cursor-pointer transition-colors hover:bg-theme-n-8 ${
                            exchange.id === selected ? "bg-theme-n-8" : ""
                        }`}
                        key={exchange.id}
                        onClick={() => setSelect && setSelect(exchange.id)}
                    >
                        <div className="mr-3">
                            <Image
                                className="crypto-logo w-8"
                                src={exchange.logo}
                                width={32}
                                height={32}
                                alt=""
                            />
                        </div>
                        <div className="grow text-left">
                            <div className="text-base-1s">{exchange.name}</div>
                        </div>
                        <div className="!w-6 !h-4 ml-6 fill-theme-primary flex items-center">
                            {exchange.id === selected && (
                                <Icon
                                    className="shrink-0 !w-4 !h-4 fill-theme-primary"
                                    name="check"
                                />
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SelectExchange;
