interface HeaderProps{
    title:string;
};

export const Header = ({name}:HeaderProps) => {
    return (
        <div>
            Header:{name}
        </div>
    );
}
 
export default Header;