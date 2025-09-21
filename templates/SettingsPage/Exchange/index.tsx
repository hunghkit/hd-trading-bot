import Field from "@/components/Field";
import Image from "@/components/Image";
import Modal from "@/components/Modal";
import { useEffect, useState } from "react";
import { ConnectExchangeRequest, UserExchange } from "types/exchange";
import SelectExchange from "../../../components/Trade/SelectExchange";
import { allExchanges } from "../../../mocks/exchanges";
import Details from "../Details";

type ExchangesProps = {
    fetchExchanges: (isNew?: boolean) => void;
};

export const ExchangeForm = ({ fetchExchanges }: ExchangesProps) => {
    const [form, setForm] = useState<ConnectExchangeRequest>({
        exchangeId: "bitget",
        apiKey: "",
        apiSecret: "",
        password: "",
    });
    const [selectExchange, setSelectExchange] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);
        setSuccess(null);

        try {
            const response = await fetch("/api/exchange/connect", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(form),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Failed to connect exchange");
            }

            setSuccess(data.message);
            setForm({
                exchangeId: "",
                apiKey: "",
                apiSecret: "",
                password: "",
            });
            setTimeout(() => {
                fetchExchanges(true);
            }, 500);
        } catch (err) {
            setError(err instanceof Error ? err.message : "An error occurred");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleInputChange = (
        field: keyof ConnectExchangeRequest,
        value: string
    ) => {
        setForm(prev => ({
            ...prev,
            [field]: value,
        }));
    };

    if (selectExchange) {
        return (
            <form>
                <div className="mb-6 text-title-1s justify-center text-center">
                    <SelectExchange
                        selected={form.exchangeId}
                        onBack={() => setSelectExchange(false)}
                        setSelect={id => {
                            setSelectExchange(false);
                            if (id) {
                                handleInputChange("exchangeId", id);
                            }
                        }}
                    />
                </div>
            </form>
        );
    }

    return (
        <form onSubmit={handleSubmit}>
            <div className="mb-6 text-title-1s justify-center text-center">
                Connect Exchange
            </div>

            {error && (
                <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                    {error}
                </div>
            )}

            {success && (
                <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg">
                    {success}
                </div>
            )}

            <div className="space-y-3">
                <div
                    onClick={() => setSelectExchange(true)}
                    className="flex items-center min-h-[4rem] px-2 py-2 border border-theme-stroke rounded-[1.25rem] text-base-2 cursor-pointer"
                >
                    <div className="flex items-center shrink-0 w-24 mr-6 text-theme-secondary md:mr-3">
                        <div className="shrink-0 w-3 h-3 mr-2 rounded bg-theme-yellow"></div>
                        Exchange
                    </div>
                    <div className="text-theme-secondary">
                        <span className="text-theme-primary">
                            {allExchanges.find(
                                exchange => exchange.id === form.exchangeId
                            )?.name || "Select an exchange"}
                        </span>
                    </div>
                </div>

                <div className="flex items-center min-h-[4rem] px-2 py-2 border border-theme-stroke rounded-[1.25rem] text-base-2">
                    <div className="flex items-center shrink-0 w-24 mr-6 text-theme-secondary md:mr-3">
                        <div className="shrink-0 w-3 h-3 mr-2 rounded bg-theme-purple"></div>
                        API Key
                    </div>
                    <Field
                        className="flex-1"
                        classInput="px-5 truncate border !border-theme-stroke bg-white"
                        value={form.apiKey}
                        onChange={e =>
                            handleInputChange("apiKey", e.target.value)
                        }
                        required
                    />
                </div>

                <div className="flex items-center min-h-[4rem] px-2 py-2 border border-theme-stroke rounded-[1.25rem] text-base-2">
                    <div className="flex items-center shrink-0 w-24 mr-6 text-theme-secondary md:mr-3">
                        <div className="shrink-0 w-3 h-3 mr-2 rounded bg-theme-green"></div>
                        Secret Key
                    </div>
                    <Field
                        className="flex-1"
                        classInput="px-5 truncate border !border-theme-stroke bg-white"
                        type="password"
                        value={form.apiSecret}
                        onChange={e =>
                            handleInputChange("apiSecret", e.target.value)
                        }
                        required
                    />
                </div>

                <div className="flex items-center min-h-[4rem] px-2 py-2 border border-theme-stroke rounded-[1.25rem] text-base-2">
                    <div className="flex items-center shrink-0 w-24 mr-6 text-theme-secondary md:mr-3">
                        <div className="shrink-0 w-3 h-3 mr-2 rounded bg-theme-green"></div>
                        Password
                    </div>
                    <Field
                        className="flex-1"
                        classInput="px-5 truncate border !border-theme-stroke bg-white"
                        type="password"
                        value={form.password}
                        onChange={e =>
                            handleInputChange("password", e.target.value)
                        }
                        placeholder="Optional"
                    />
                </div>
            </div>

            <button
                type="submit"
                className="btn-primary w-full mt-4"
                disabled={
                    isSubmitting ||
                    !form.exchangeId ||
                    !form.apiKey ||
                    !form.apiSecret
                }
            >
                {isSubmitting ? "Connecting..." : "Connect Exchange"}
            </button>
        </form>
    );
};

const Exchanges = () => {
    const [visibleModalTrade, setVisibleModalTrade] = useState<boolean>(false);
    const [exchanges, setExchanges] = useState<UserExchange[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchExchanges();
    }, []);

    const fetchExchanges = async (isNew?: boolean) => {
        try {
            if (isNew) {
                setVisibleModalTrade(false);
            }

            const response = await fetch("/api/exchange/list");
            const data = await response.json();

            if (response.ok) {
                setExchanges(data.exchanges);
            } else {
                console.error("Failed to fetch exchanges:", data.error);
            }
        } catch (error) {
            console.error("Error fetching exchanges:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDisconnect = async (id: string) => {
        try {
            const response = await fetch(`/api/exchange/disconnect?id=${id}`, {
                method: "DELETE",
            });

            if (response.ok) {
                // Remove the exchange from the list
                setExchanges(prev => prev.filter(ex => ex.id !== id));
                fetchExchanges();
            } else {
                const data = await response.json();
                console.error("Failed to disconnect exchange:", data.error);
            }
        } catch (error) {
            console.error("Error disconnecting exchange:", error);
        }
    };

    return (
        <Details
            title="Exchanges"
            desciption="Connect exchanges for a more flexible trading method"
            colorImage="bg-theme-brand-100"
            right={
                <button
                    className="btn-primary"
                    onClick={() => setVisibleModalTrade(true)}
                >
                    Connect
                </button>
            }
        >
            <div className="space-y-6">
                {loading ? (
                    <div className="text-center py-8">Loading exchanges...</div>
                ) : exchanges.length === 0 ? (
                    <div className="text-center py-8 text-theme-secondary">
                        No exchanges connected yet. Click "Connect" to add your
                        first exchange.
                    </div>
                ) : (
                    exchanges.map(exchange => (
                        <div key={exchange.id}>
                            <div className="flex items-center mb-2 text-base-2">
                                <div className="mr-3">
                                    <Image
                                        className="w-6 opacity-100"
                                        src={exchange.logo}
                                        width={24}
                                        height={24}
                                        alt=""
                                    />
                                </div>
                                {exchange.name} {exchange.apiKey?.slice(0, 5)}
                                ...{exchange.apiKey?.slice(-5)}
                            </div>
                            <div className="relative">
                                <Field
                                    className="flex-1"
                                    classInput="pl-12 pr-42 truncate"
                                    value="••••••••••••••••"
                                    readOnly
                                />
                                <button
                                    className="btn absolute right-1 bottom-1 w-38 h-10 bg-theme-on-surface-3 rounded-lg text-theme-primary hover:bg-theme-primary hover:text-theme-light"
                                    onClick={() =>
                                        handleDisconnect(exchange.id)
                                    }
                                >
                                    Disconnect
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
            <Modal
                visible={visibleModalTrade}
                onClose={() => setVisibleModalTrade(false)}
            >
                <ExchangeForm fetchExchanges={fetchExchanges} />
            </Modal>
        </Details>
    );
};

export default Exchanges;
