"use client";
import React, { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useParams } from "next/navigation";
import { Id } from "@/convex/_generated/dataModel";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Loader2, Heart, Star, Trophy } from "lucide-react";
import Image from "next/image";

export default function PetPage() {
  const { workspaceId } = useParams();
  const workspaceIdConvex = workspaceId as Id<"workspaces">;
  const [selectedPet, setSelectedPet] = useState<"long" | "gou">("long");
  const [isPetHappy, setIsPetHappy] = useState(false);
  const [showMessage, setShowMessage] = useState(false);
  const [message, setMessage] = useState("");
  const [isClient, setIsClient] = useState(false);
  
  // 查询团队宠物
  const pet = useQuery(api.points.getTeamPet, { workspaceId: workspaceIdConvex });
  const initTeamPet = useMutation(api.points.initTeamPet);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // 如果没有宠物，初始化一个
  useEffect(() => {
    if (pet === null) {
      initTeamPet({ workspaceId: workspaceIdConvex, appearance: selectedPet });
    }
  }, [pet, workspaceIdConvex, selectedPet, initTeamPet]);

  // 处理宠物点击
  const handlePetClick = () => {
    if (!isClient) return; // Only handle on client side
    
    setIsPetHappy(true);
    setShowMessage(true);
    
    // 随机选择一条消息
    const messages = [
      "主人好！",
      "今天也要加油哦！",
      "最喜欢主人了！",
      "要摸摸头吗？",
      "我们一起努力吧！"
    ];
    setMessage(messages[Math.floor(Math.random() * messages.length)]);
    
    // 3秒后重置状态
    setTimeout(() => {
      setIsPetHappy(false);
      setShowMessage(false);
    }, 3000);
  };

  if (pet === undefined) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
      </div>
    );
  }

  const expPercent = ((pet?.exp ?? 0) / 100) * 100;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-bold text-purple-700 mb-2">Team Pet</h1>
        <p className="text-gray-600">Take care of your team's virtual companion!</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Pet Display Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>{pet?.name}</span>
              <span className="text-purple-600">Lv.{pet?.level}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div 
              className="relative aspect-square mb-4 cursor-pointer"
              onClick={handlePetClick}
            >
              <motion.div
                animate={{
                  scale: isPetHappy ? 1.1 : 1,
                  rotate: isPetHappy ? [-5, 5, -5, 5, 0] : 0,
                }}
                transition={{ duration: 0.5 }}
                className="w-full h-full"
              >
                <Image
                  src={pet?.appearance === "gou" ? "/pets/dog.svg" : "/pets/dragon.svg"}
                  alt={pet?.name ?? "Team Pet"}
                  fill
                  className="object-contain"
                />
              </motion.div>
              
              {/* 消息气泡 */}
              <AnimatePresence>
                {showMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-full bg-white p-3 rounded-lg shadow-lg"
                  >
                    <div className="text-sm text-gray-700">{message}</div>
                    <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 rotate-45 w-2 h-2 bg-white"></div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>EXP</span>
                <span>{pet?.exp}/100</span>
              </div>
              <Progress value={expPercent} className="h-2" />
            </div>
          </CardContent>
        </Card>

        {/* Pet Stats Card */}
        <Card>
          <CardHeader>
            <CardTitle>Pet Stats</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Recent Activities</h3>
                <div className="space-y-2">
                  {pet?.history?.slice(-5).reverse().map((event, index) => (
                    <motion.div
                      key={event.at}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex justify-between items-center p-2 bg-gray-50 rounded-lg"
                    >
                      <span className="text-sm">{event.type}</span>
                      <span className="text-sm text-purple-600">+{event.value} EXP</span>
                    </motion.div>
                  ))}
                </div>
              </div>
              
              {/* 成就展示 */}
              <div className="mt-6">
                <h3 className="font-semibold mb-2">Achievements</h3>
                <div className="grid grid-cols-3 gap-2">
                  <div className="flex flex-col items-center p-2 bg-purple-50 rounded-lg">
                    <Heart className="w-6 h-6 text-pink-500" />
                    <span className="text-xs mt-1">Level {pet?.level}</span>
                  </div>
                  <div className="flex flex-col items-center p-2 bg-purple-50 rounded-lg">
                    <Star className="w-6 h-6 text-yellow-500" />
                    <span className="text-xs mt-1">{pet?.exp} EXP</span>
                  </div>
                  <div className="flex flex-col items-center p-2 bg-purple-50 rounded-lg">
                    <Trophy className="w-6 h-6 text-purple-500" />
                    <span className="text-xs mt-1">Top Pet</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 