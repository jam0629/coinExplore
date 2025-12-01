'use client';

import React, { useEffect, useRef } from 'react';
import { createChart, IChartApi } from 'lightweight-charts';
import { wsService } from '@/services/websocket';
import { getKlines } from '@/services/binance';
import { KlineData } from '@/types';

interface ChartProps {
    symbol: string;
    color?: string;
}

export default function Chart({ symbol, color = '#26a69a' }: ChartProps) {
    const chartContainerRef = useRef<HTMLDivElement>(null);
    const chartRef = useRef<IChartApi | null>(null);
    const seriesRef = useRef<any>(null);

    useEffect(() => {
        if (!chartContainerRef.current) return;

        // Initialize Chart (v3.8.0)
        const chart = createChart(chartContainerRef.current, {
            width: chartContainerRef.current.clientWidth,
            height: 200,
            layout: {
                backgroundColor: 'transparent',
                textColor: '#d1d4dc',
            },
            grid: {
                vertLines: { visible: true, color: '#2B2B43' },
                horzLines: { visible: true, color: '#2B2B43' },
            },
            timeScale: {
                visible: true,
                timeVisible: true,
                secondsVisible: false,
                borderColor: '#2B2B43',
                tickMarkFormatter: (time: number) => {
                    const date = new Date(time * 1000);
                    return date.toLocaleTimeString('ko-KR', {
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: false,
                        timeZone: 'Asia/Seoul'
                    });
                },
            },
            rightPriceScale: {
                visible: true,
                borderColor: '#2B2B43',
            },
            localization: {
                locale: 'ko-KR',
                dateFormat: 'yyyy-MM-dd',
                timeFormatter: (time: number) => {
                    const date = new Date(time * 1000);
                    return date.toLocaleString('ko-KR', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: false,
                        timeZone: 'Asia/Seoul'
                    });
                },
            },
        });

        const newSeries = chart.addCandlestickSeries({
            upColor: '#26a69a',
            downColor: '#ef5350',
            borderVisible: false,
            wickUpColor: '#26a69a',
            wickDownColor: '#ef5350',
        });

        chartRef.current = chart;
        seriesRef.current = newSeries;

        // Fetch Historical Data
        const loadHistory = async () => {
            try {
                const history = await getKlines(symbol, '1m', 200);
                newSeries.setData(history as any);
            } catch (error) {
                console.error('Failed to load historical data:', error);
            }
        };

        loadHistory();

        const handleResize = () => {
            if (chartContainerRef.current) {
                chart.applyOptions({ width: chartContainerRef.current.clientWidth });
            }
        };

        window.addEventListener('resize', handleResize);

        // WebSocket Data Handler
        const handleWsData = (data: KlineData) => {
            if (seriesRef.current) {
                seriesRef.current.update(data as any);
            }
        };

        // Subscribe to WebSocket Service
        wsService.subscribe(handleWsData);

        return () => {
            window.removeEventListener('resize', handleResize);
            wsService.unsubscribe(handleWsData);
            chart.remove();
        };
    }, [symbol]);

    return (
        <div style={{ position: 'relative', width: '100%', height: '200px' }}>
            <div style={{
                position: 'absolute',
                top: '12px',
                left: '12px',
                zIndex: 2,
                color: '#E0E3EB',
                fontSize: '14px',
                fontWeight: 600,
                fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
                pointerEvents: 'none',
            }}>
                {symbol}
            </div>
            <div ref={chartContainerRef} style={{ width: '100%', height: '100%' }} />
        </div>
    );
}
