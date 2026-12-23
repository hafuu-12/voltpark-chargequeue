#include <iostream>
#include <queue>
#include <stack>
#include <string>
using namespace std;

// LINKED LIST
class LinkedList
{
    struct Node
    {
        int id;
        string status;
        Node* next;
    };

    Node* head;

public:
    LinkedList()
    {
        head = NULL;
    }

    bool search(int id)
    {
        Node* temp = head;

        while (temp != NULL)
        {
            if (temp->id == id)
                return true;

            temp = temp->next;
        }

        return false;
    }

    void insert(int id, string status)
    {
        Node* newNode = new Node;

        newNode->id = id;
        newNode->status = status;
        newNode->next = NULL;

        if (head == NULL)
        {
            head = newNode;
        }
        else
        {
            Node* temp = head;

            while (temp->next != NULL)
                temp = temp->next;

            temp->next = newNode;
        }
    }

    void updateStatus(int id, string status)
    {
        Node* temp = head;

        while (temp != NULL)
        {
            if (temp->id == id)
            {
                temp->status = status;
                return;
            }

            temp = temp->next;
        }
    }

    void remove(int id)
    {
        Node* temp = head;
        Node* previous = NULL;

        while (temp != NULL)
        {
            if (temp->id == id)
            {
                if (previous == NULL)
                    head = temp->next;
                else
                    previous->next = temp->next;

                delete temp;
                return;
            }

            previous = temp;
            temp = temp->next;
        }
    }

    void display()
    {
        Node* temp = head;

        if (head == NULL)
        {
            cout << "No active vehicle records.\n";
            return;
        }

        while (temp != NULL)
        {
            cout << "Vehicle ID: " << temp->id;
            cout << " | Status: " << temp->status << endl;

            temp = temp->next;
        }
    }
};


// BINARY SEARCH TREE
class MaintenanceBST
{
    struct Node
    {
        int date;
        string task;
        Node* left;
        Node* right;
    };

    Node* root;

    Node* insertNode(Node* root, int date, string task)
    {
        if (root == NULL)
        {
            Node* newNode = new Node;

            newNode->date = date;
            newNode->task = task;
            newNode->left = NULL;
            newNode->right = NULL;

            return newNode;
        }

        if (date < root->date)
            root->left = insertNode(root->left, date, task);
        else
            root->right = insertNode(root->right, date, task);

        return root;
    }

    void inorder(Node* root)
    {
        if (root != NULL)
        {
            inorder(root->left);

            cout << "Date: " << root->date;
            cout << " | Task: " << root->task << endl;

            inorder(root->right);
        }
    }

public:
    MaintenanceBST()
    {
        root = NULL;
    }

    void insert(int date, string task)
    {
        root = insertNode(root, date, task);
    }

    void display()
    {
        if (root == NULL)
        {
            cout << "No maintenance tasks.\n";
            return;
        }

        cout << "\nMaintenance Tasks (Earliest First):\n";
        inorder(root);
    }
};


// BILLING RECORD
struct Bill
{
    int id;
    double energy;
    double amount;
};


// STATION CLASS
class Station
{
    string name;

    int chargingPoints[3];

    queue<int> waitingQueue;

    LinkedList records;

    stack<Bill> billingStack;

    MaintenanceBST maintenance;

public:

    Station()
    {
        name = "";

        for (int i = 0; i < 3; i++)
            chargingPoints[i] = 0;
    }

    void setName(string n)
    {
        name = n;
    }

    string getName()
    {
        return name;
    }

    int freePoints()
    {
        int count = 0;

        for (int i = 0; i < 3; i++)
        {
            if (chargingPoints[i] == 0)
                count++;
        }

        return count;
    }

    bool hasVehicle(int id)
    {
        return records.search(id);
    }

    void registerVehicle(int id)
    {
        int point = -1;

        for (int i = 0; i < 3; i++)
        {
            if (chargingPoints[i] == 0)
            {
                point = i;
                break;
            }
        }

        if (point != -1)
        {
            chargingPoints[point] = id;

            records.insert(id, "Charging");

            cout << "Vehicle " << id;
            cout << " assigned to charging point ";
            cout << point + 1 << endl;
        }
        else
        {
            waitingQueue.push(id);

            records.insert(id, "Waiting");

            cout << "All points are busy.\n";
            cout << "Vehicle added to waiting queue.\n";
        }
    }

    void displayStatus()
    {
        cout << "\nStation: " << name << endl;

        for (int i = 0; i < 3; i++)
        {
            cout << "Charging Point " << i + 1 << ": ";

            if (chargingPoints[i] == 0)
                cout << "Free\n";
            else
                cout << "Vehicle " << chargingPoints[i] << endl;
        }

        cout << "Waiting Vehicles: " << waitingQueue.size() << endl;
    }

    void completeCharging()
    {
        int point;

        cout << "Enter charging point number (1-3): ";
        cin >> point;

        if (point < 1 || point > 3)
        {
            cout << "Invalid charging point.\n";
            return;
        }

        if (chargingPoints[point - 1] == 0)
        {
            cout << "This point is already free.\n";
            return;
        }

        int id = chargingPoints[point - 1];

        double energy;

        cout << "Enter energy consumed (kWh): ";
        cin >> energy;

        if (energy <= 0)
        {
            cout << "Invalid energy amount.\n";
            return;
        }

        double amount = energy * 50;

        Bill b;

        b.id = id;
        b.energy = energy;
        b.amount = amount;

        billingStack.push(b);

        cout << "\nCharging Completed!\n";
        cout << "Vehicle ID: " << id << endl;
        cout << "Energy: " << energy << " kWh\n";
        cout << "Total Bill: Rs. " << amount << endl;

        // Remove completed vehicle from active records
        records.remove(id);

        chargingPoints[point - 1] = 0;

        // Assign next waiting vehicle
        if (!waitingQueue.empty())
        {
            int nextID = waitingQueue.front();
            waitingQueue.pop();

            chargingPoints[point - 1] = nextID;

            records.updateStatus(nextID, "Charging");

            cout << "\nVehicle " << nextID;
            cout << " moved from queue to charging point ";
            cout << point << endl;
        }
    }

    void showRecords()
    {
        cout << "\nVehicle Records:\n";
        records.display();
    }

    void showBills()
    {
        if (billingStack.empty())
        {
            cout << "No billing records available.\n";
            return;
        }

        stack<Bill> temp = billingStack;

        cout << "\nBilling Records (Latest First):\n";

        while (!temp.empty())
        {
            Bill b = temp.top();

            cout << "Vehicle ID: " << b.id << endl;
            cout << "Energy: " << b.energy << " kWh\n";
            cout << "Bill: Rs. " << b.amount << endl;
            cout << "-------------------\n";

            temp.pop();
        }
    }

    void addMaintenance()
    {
        int date;
        string task;

        cout << "Enter maintenance date (YYYYMMDD): ";
        cin >> date;

        cout << "Enter maintenance task (one word): ";
        cin >> task;

        maintenance.insert(date, task);

        cout << "Maintenance task added.\n";
    }

    void showMaintenance()
    {
        maintenance.display();
    }
};


// GRAPH CLASS
class CityNetwork
{
    int distance[3][3];

public:

    CityNetwork()
    {
        distance[0][0] = 0;
        distance[0][1] = 4;
        distance[0][2] = 7;

        distance[1][0] = 4;
        distance[1][1] = 0;
        distance[1][2] = 2;

        distance[2][0] = 7;
        distance[2][1] = 2;
        distance[2][2] = 0;
    }

    void findStations(Station stations[], int current)
    {
        int dist[3];
        bool visited[3];

        for (int i = 0; i < 3; i++)
        {
            dist[i] = 9999;
            visited[i] = false;
        }

        dist[current] = 0;

        // Dijkstra's Algorithm
        for (int count = 0; count < 3; count++)
        {
            int min = 9999;
            int u = -1;

            for (int i = 0; i < 3; i++)
            {
                if (!visited[i] && dist[i] < min)
                {
                    min = dist[i];
                    u = i;
                }
            }

            if (u == -1)
                break;

            visited[u] = true;

            for (int v = 0; v < 3; v++)
            {
                if (!visited[v] &&
                    distance[u][v] != 0 &&
                    dist[u] + distance[u][v] < dist[v])
                {
                    dist[v] = dist[u] + distance[u][v];
                }
            }
        }

        cout << "\nOther Stations:\n";

        for (int i = 0; i < 3; i++)
        {
            if (i != current)
            {
                cout << i + 1 << ". " << stations[i].getName();
                cout << " | Distance: " << dist[i] << " km";
                cout << " | Free Points: " << stations[i].freePoints();
                cout << endl;
            }
        }
    }
};


int main()
{
    Station stations[3];

    stations[0].setName("Station A");
    stations[1].setName("Station B");
    stations[2].setName("Station C");

    CityNetwork city;

    int choice;
    int stationNo;
    int id;

    do
    {
        cout << "\n WELCOME To CHARGEQUEUE SYSTEM \n";

        cout << "1. Register Vehicle\n";
        cout << "2. Complete Charging\n";
        cout << "3. Display Station Status\n";
        cout << "4. Display Vehicle Records\n";
        cout << "5. Display Billing Records\n";
        cout << "6. Add Maintenance Task\n";
        cout << "7. Display Maintenance Tasks\n";
        cout << "8. Find Other Stations\n";
        cout << "9. Exit\n";

        cout << "Enter choice: ";
        cin >> choice;

        if (choice >= 1 && choice <= 7)
        {
            cout << "\nSelect Station:\n";

            for (int i = 0; i < 3; i++)
            {
                cout << i + 1 << ". " << stations[i].getName() << endl;
            }

            cout << "Enter station number: ";
            cin >> stationNo;

            if (stationNo < 1 || stationNo > 3)
            {
                cout << "Invalid station.\n";
                continue;
            }

            stationNo--;

            if (choice == 1)
            {
                cout << "Enter Vehicle ID: ";

try
{
    cin >> id;

    if (cin.fail())
    {
        throw "Invalid Vehicle ID! Please enter numbers only.";
    }

    if (id <= 0)
    {
        throw "Vehicle ID must be positive.";
    }
}
catch (const char* msg)
{
    cout << msg << endl;
    cin.clear();
    cin.ignore(1000, '\n');
    continue;
}

                bool duplicate = false;

                for (int i = 0; i < 3; i++)
                {
                    if (stations[i].hasVehicle(id))
                    {
                        duplicate = true;
                        break;
                    }
                }

                if (duplicate)
                {
                    cout << "Vehicle ID already exists in the system.\n";
                }
                else if (stations[stationNo].freePoints() > 0)
                {
                    stations[stationNo].registerVehicle(id);
                }
                else
                {
                    cout << "\nThis station is full.\n";
                    cout << "1. Wait in this station\n";
                    cout << "2. Find another station\n";

                    int option;
                    cout << "Enter choice: ";
                    cin >> option;

                    if (option == 1)
                    {
                        stations[stationNo].registerVehicle(id);
                    }
                    else if (option == 2)
                    {
                        city.findStations(stations, stationNo);

                        int other;
                        cout << "Select another station (1-3): ";
                        cin >> other;

                        if (other < 1 || other > 3)
                        {
                            cout << "Invalid station.\n";
                        }
                        else if (other - 1 == stationNo)
                        {
                            cout << "Select a different station.\n";
                        }
                        else if (stations[other - 1].freePoints() > 0)
                        {
                            stations[other - 1].registerVehicle(id);
                        }
                        else
                        {
                            cout << "Selected station is also full.\n";
                        }
                    }
                    else
                    {
                        cout << "Invalid choice.\n";
                    }
                }
            }

            else if (choice == 2)
            {
                stations[stationNo].completeCharging();
            }

            else if (choice == 3)
            {
                stations[stationNo].displayStatus();
            }

            else if (choice == 4)
            {
                stations[stationNo].showRecords();
            }

            else if (choice == 5)
            {
                stations[stationNo].showBills();
            }

            else if (choice == 6)
            {
                stations[stationNo].addMaintenance();
            }

            else if (choice == 7)
            {
                stations[stationNo].showMaintenance();
            }
        }

        else if (choice == 8)
        {
            cout << "\nSelect Current Station:\n";

            for (int i = 0; i < 3; i++)
            {
                cout << i + 1 << ". " << stations[i].getName() << endl;
            }

            cout << "Enter station number: ";
            cin >> stationNo;

            if (stationNo >= 1 && stationNo <= 3)
                city.findStations(stations, stationNo - 1);
            else
                cout << "Invalid station.\n";
        }

        else if (choice == 9)
        {
            cout << "Exiting ChargeQueue System.\n";
        }

        else
        {
            cout << "Invalid menu choice.\n";
        }

    } while (choice != 9);

    return 0;
}