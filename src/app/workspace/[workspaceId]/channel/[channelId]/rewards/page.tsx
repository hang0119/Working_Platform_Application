"use client";

import React, { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useParams } from "next/navigation";
import { Id } from "@/convex/_generated/dataModel";
import { motion, AnimatePresence } from "framer-motion";
import { TrophyIcon, GiftIcon, HistoryIcon, CoinsIcon } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

const RewardsPage = () => {
  const { workspaceId, channelId } = useParams();
  const workspaceIdConvex = workspaceId as Id<"workspaces">;
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"rewards" | "history">("rewards");

  // 获取奖励列表
  const rewards = useQuery(api.points.getRewards, { workspaceId: workspaceIdConvex });
  // 获取用户积分
  const userPoints = useQuery(
    api.points.getUserPoints,
    workspaceIdConvex
      ? { userId: "current", workspaceId: workspaceIdConvex }
      : "skip"
  );
  // 获取兑换历史
  const redemptions = useQuery(api.points.getRedemptions, { userId: "current" });

  // 兑换奖励
  const redeemReward = useMutation(api.points.redeemReward);

  const handleRedeem = async (rewardId: Id<"rewards">) => {
    try {
      await redeemReward({ rewardId, workspaceId: workspaceIdConvex });
      toast({
        title: "兑换成功",
        description: "奖励已添加到您的账户",
      });
    } catch (error) {
      toast({
        title: "兑换失败",
        description: error instanceof Error ? error.message : "请稍后重试",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="p-4 max-w-5xl mx-auto bg-gradient-to-br from-purple-50 to-blue-50 min-h-screen">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-4xl font-bold mb-2 text-purple-700 flex items-center gap-3">
          <GiftIcon className="w-8 h-8" />
          积分兑换
        </h1>
        <div className="flex items-center gap-2 text-gray-600">
          <CoinsIcon className="w-5 h-5 text-yellow-500" />
          <span className="font-bold text-yellow-600">{userPoints ?? 0}</span>
          <span>积分</span>
        </div>
      </motion.div>

      <div className="flex gap-4 mb-6">
        <button
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
            activeTab === "rewards"
              ? "bg-purple-600 text-white shadow-md"
              : "bg-gray-100 hover:bg-gray-200"
          }`}
          onClick={() => setActiveTab("rewards")}
        >
          <GiftIcon className="w-5 h-5" />
          可兑换奖励
        </button>
        <button
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
            activeTab === "history"
              ? "bg-purple-600 text-white shadow-md"
              : "bg-gray-100 hover:bg-gray-200"
          }`}
          onClick={() => setActiveTab("history")}
        >
          <HistoryIcon className="w-5 h-5" />
          兑换历史
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === "rewards" ? (
          <motion.div
            key="rewards"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {rewards?.map((reward) => (
              <motion.div
                key={reward._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl shadow-lg p-4 flex flex-col"
              >
                {reward.image && (
                  <img
                    src={reward.image}
                    alt={reward.name}
                    className="w-full h-40 object-cover rounded-lg mb-4"
                  />
                )}
                <h3 className="text-xl font-bold mb-2">{reward.name}</h3>
                <p className="text-gray-600 text-sm mb-4 flex-grow">
                  {reward.description}
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <CoinsIcon className="w-5 h-5 text-yellow-500" />
                    <span className="font-bold text-yellow-600">
                      {reward.points}
                    </span>
                  </div>
                  <button
                    onClick={() => handleRedeem(reward._id)}
                    disabled={!userPoints || userPoints < reward.points}
                    className={`px-4 py-2 rounded-lg transition-all ${
                      userPoints && userPoints >= reward.points
                        ? "bg-purple-600 text-white hover:bg-purple-700"
                        : "bg-gray-200 text-gray-500 cursor-not-allowed"
                    }`}
                  >
                    兑换
                  </button>
                </div>
                {reward.stock !== undefined && (
                  <div className="text-sm text-gray-500 mt-2">
                    剩余: {reward.stock}
                  </div>
                )}
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="history"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="bg-white rounded-xl shadow-lg p-4"
          >
            <div className="space-y-4">
              {redemptions?.map((redemption) => (
                <motion.div
                  key={redemption._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center justify-between p-4 rounded-lg bg-gray-50"
                >
                  <div>
                    <h3 className="font-bold">{redemption.reward?.name}</h3>
                    <p className="text-sm text-gray-500">
                      {new Date(redemption.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-purple-600 font-bold">
                      -{redemption.points}
                    </span>
                    <span
                      className={`px-2 py-1 rounded text-sm ${
                        redemption.status === "completed"
                          ? "bg-green-100 text-green-700"
                          : redemption.status === "pending"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {redemption.status === "completed"
                        ? "已完成"
                        : redemption.status === "pending"
                        ? "处理中"
                        : "已取消"}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default RewardsPage; 