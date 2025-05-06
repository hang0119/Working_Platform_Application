interface HeaderProps{
    title:string;
};

export const Header = ({title}:HeaderProps) => {
    return (
        <div className="bg-white border-b ">
            Header:{title}
        </div>
    );
}
 
export default Header;