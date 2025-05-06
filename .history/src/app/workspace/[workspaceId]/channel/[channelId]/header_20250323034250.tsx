import { Button } from "@/components/ui/button";

interface HeaderProps{
    title:string;
};

export const Header = ({title}:HeaderProps) => {
    return (
        <div className="bg-white border-b h-[49px] flex items-center px-4 overflow-hidden">
            <Button>
                
            </Button>
        </div>
    );
}
 
export default Header;