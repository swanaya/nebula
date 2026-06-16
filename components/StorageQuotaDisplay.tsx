'use client';

import React, { useState, useEffect } from 'react';
import { formatFileSize, formatStoragePercentage } from '@/lib/utils/helpers';
import { StorageQuota } from '@/lib/types';

interface StorageQuotaDisplayProps {
  quota: StorageQuota | null;
  isLoading?: boolean;
}

export function StorageQuotaDisplay({ quota, isLoading = false }: StorageQuotaDisplayProps) {
  const [animatedPercentage, setAnimatedPercentage] = useState(0);

  useEffect(() => {
    if (quota) {
      const target = formatStoragePercentage(quota.usedStorage, quota.totalStorage);
      const interval = setInterval(() => {
        setAnimatedPercentage(prev => {
          if (prev >= target) {
            clearInterval(interval);
            return target;
          }
          return prev + Math.ceil((target - prev) / 10);
        });
      }, 50);
      return () => clearInterval(interval);
    }
  }, [quota]);

  if (!quota || isLoading) {
    return (
      <div className="glass rounded-xl p-6 text-white animate-pulse">
        <div className="h-8 bg-white/10 rounded w-40 mb-4"></div>
        <div className="h-3 bg-white/10 rounded w-full mb-3"></div>
        <div className="h-4 bg-white/10 rounded w-32"></div>
      </div>
    );
  }

  const percentage = formatStoragePercentage(quota.usedStorage, quota.totalStorage);
  const statusColor = percentage < 50 ? 'blue' : percentage < 80 ? 'yellow' : 'red';
  const statusIcon = percentage < 50 ? '✅' : percentage < 80 ? '⚠️' : '🔴';
  const statusLabel = percentage < 50 ? 'Good' : percentage < 80 ? 'Warning' : 'Critical';

  const colorClasses = {
    blue: 'from-blue-500/20 to-blue-600/20 border-blue-500/30',
    yellow: 'from-yellow-500/20 to-yellow-600/20 border-yellow-500/30',
    red: 'from-red-500/20 to-red-600/20 border-red-500/30'
  };

  const progressClasses = {
    blue: 'bg-gradient-to-r from-blue-400 to-blue-500',
    yellow: 'bg-gradient-to-r from-yellow-400 to-yellow-500',
    red: 'bg-gradient-to-r from-red-400 to-red-500'
  };

  return (
    <div className={`glass-dark rounded-xl p-6 border border-white/10 bg-gradient-to-br ${colorClasses[statusColor as keyof typeof colorClasses]} backdrop-blur-md`}>
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-white mb-1">Storage Usage</h3>
          <p className="text-sm text-gray-400">
            {formatFileSize(quota.usedStorage)} of {formatFileSize(quota.totalStorage)} used
          </p>
        </div>
        <div className="text-right">
          <div className="text-2xl mb-1">{statusIcon}</div>
          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
            statusColor === 'blue' ? 'bg-blue-500/30 text-blue-200' :
            statusColor === 'yellow' ? 'bg-yellow-500/30 text-yellow-200' :
            'bg-red-500/30 text-red-200'
          }`}>
            {statusLabel}
          </span>
        </div>
      </div>

      <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden mb-3 border border-white/5">
        <div
          className={`h-full rounded-full transition-all duration-500 ${progressClasses[statusColor as keyof typeof progressClasses]}`}
          style={{ width: `${Math.min(animatedPercentage, 100)}%` }}
        ></div>
      </div>

      <div className="flex justify-between text-sm text-gray-300">
        <span className="font-medium">{animatedPercentage}%</span>
        <span>{formatFileSize(quota.availableStorage)} available</span>
      </div>

      {percentage >= 90 && (
        <div className="mt-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-sm text-red-300 flex items-start gap-2">
          <span className="text-lg">⚠️</span>
          <span>You&apos;re running low on storage! Consider upgrading or deleting old files.</span>
        </div>
      )}
    </div>
  );
}
